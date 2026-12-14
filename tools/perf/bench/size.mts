import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';
import { build, transform, type Metafile } from 'esbuild';
import { ROOT, readArgs, withLock, writeResult } from './browser.mts';

const REPO = path.resolve(ROOT, '../..');
const PACKAGES = path.join(REPO, 'packages');
const UI = path.join(PACKAGES, 'ui');
const DIST = path.join(UI, 'dist');
const BUILT_PACKAGES = ['ui', 'core', 'widgets', 'utils', 'hooks', 'i18n'];
const INTERACTIVE = [`${path.sep}packages${path.sep}core${path.sep}`, `${path.sep}packages${path.sep}widgets${path.sep}`];
const CLASS_HASH = /_([a-z0-9]{5})_\d+$/;
const LIMITS = path.join(ROOT, 'limits.json');

interface Sizes { min: number, gzip: number, brotli: number }

const sizesOf = (text: string): Sizes => {
  const bytes = Buffer.from(text);
  return {
    min: bytes.length,
    gzip: gzipSync(bytes, { level: 9 }).length,
    brotli: brotliCompressSync(bytes, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length,
  };
};

const newestIn = (dir: string, skip: (file: string) => boolean = () => false): number => {
  if (!existsSync(dir)) return 0;
  let newest = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (skip(file)) continue;
    const time = entry.isDirectory() ? newestIn(file, skip) : statSync(file).mtimeMs;
    newest = Math.max(newest, time);
  }
  return newest;
};

const isNotShipped = (file: string) => file.includes('__tests__') || file.endsWith('.stories.tsx') || file.endsWith('.test.ts') || file.endsWith('.test.tsx');

const stalePackages = () => BUILT_PACKAGES.filter((name) => {
  const dist = newestIn(path.join(PACKAGES, name, 'dist'));
  if (dist === 0) return true;
  return newestIn(path.join(PACKAGES, name, 'src'), isNotShipped) > dist;
});

const ensureBuilt = async () => {
  const stale = stalePackages();
  if (stale.length === 0) return;
  console.log(`dist is missing or older than src in: ${stale.join(', ')}; running pnpm --filter @vega-ui/react... build`);
  try {
    await withLock('size-build', async () => execSync('pnpm --filter "@vega-ui/react..." build', { cwd: REPO, stdio: 'inherit' }));
  } catch {
    console.error('build failed: run `pnpm --filter "@vega-ui/react..." build` and fix it, then rerun size');
    process.exit(1);
  }
};

const entries = () => {
  const list = [{ name: '.', file: path.join(DIST, 'index.js') }];
  for (const entry of readdirSync(DIST, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === 'internals') continue;
    const file = path.join(DIST, entry.name, 'index.js');
    if (existsSync(file)) list.push({ name: `./${entry.name}`, file });
  }
  return list;
};

const bundle = async (file: string) => {
  const result = await build({
    stdin: { contents: `export * from ${JSON.stringify(file)};`, resolveDir: UI, loader: 'js' },
    bundle: true,
    minify: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    external: ['react', 'react-dom', 'react/*', 'react-dom/*'],
    write: false,
    metafile: true,
    absWorkingDir: REPO,
    logLevel: 'silent',
  });
  return { code: result.outputFiles[0].text, metafile: result.metafile };
};

const hashesOf = (metafile: Metafile) => {
  const hashes = new Set<string>();
  for (const input of Object.keys(metafile.inputs)) {
    if (!input.endsWith('.module.css.js')) continue;
    const source = readFileSync(path.resolve(REPO, input), 'utf8');
    for (const [, value] of source.matchAll(/"([^"]*)"/g)) {
      for (const className of value.split(/\s+/)) {
        const match = CLASS_HASH.exec(className);
        if (match) hashes.add(match[1]);
      }
    }
  }
  return hashes;
};

const topLevelBlocks = (css: string) => {
  const blocks: string[] = [];
  let depth = 0;
  let start = 0;
  let quote = '';
  for (let position = 0; position < css.length; position += 1) {
    const character = css[position];
    if (quote) {
      if (character === quote && css[position - 1] !== '\\') quote = '';
      continue;
    }
    if (character === '"' || character === '\'') quote = character;
    else if (character === '{') depth += 1;
    else if (character === ';' && depth === 0) {
      blocks.push(css.slice(start, position + 1));
      start = position + 1;
    } else if (character === '}') {
      depth -= 1;
      if (depth === 0) {
        blocks.push(css.slice(start, position + 1));
        start = position + 1;
      }
    }
  }
  return blocks;
};

const ownedBlocks = (css: string) => {
  const owned: { owner: string | null, text: string }[] = [];
  let owner: string | null = null;
  for (const text of topLevelBlocks(css)) {
    const match = /_[\w-]+?_([a-z0-9]{5})_\d+/.exec(text);
    if (match) owner = match[1];
    owned.push({ owner, text });
  }
  return owned;
};

const minifiedCss = async (files: string[]) => {
  const source = files.map((file) => readFileSync(file, 'utf8')).join('\n');
  const { code } = await transform(source, { loader: 'css', minify: true });
  return code;
};

const cssFilesIn = (dir: string) => readdirSync(dir).filter((file) => file.endsWith('.css') && file !== 'index.css').map((file) => path.join(dir, file));

const kb = (bytes: number) => (bytes / 1024).toFixed(1);

await ensureBuilt();

const indexCss = readFileSync(path.join(DIST, 'index.css'), 'utf8');
const blocks = ownedBlocks(indexCss);
const results: { entry: string, js: Sizes, css: Sizes, modules: number, interactive: boolean }[] = [];
const includedByEntry = new Map<string, Record<string, number>>();

const includedOf = (metafile: Metafile) => {
  const included: Record<string, number> = {};
  for (const output of Object.values(metafile.outputs)) {
    for (const [input, { bytesInOutput }] of Object.entries(output.inputs)) {
      if (bytesInOutput > 0) included[input] = bytesInOutput;
    }
  }
  return included;
};

for (const { name, file } of entries()) {
  const { code, metafile } = await bundle(file);
  const hashes = hashesOf(metafile);
  const css = blocks.filter((block) => block.owner !== null && hashes.has(block.owner)).map((block) => block.text).join('');
  const included = includedOf(metafile);
  const inputs = Object.keys(included);
  const interactive = name !== '.' && inputs.some((input) => INTERACTIVE.some((marker) => path.resolve(REPO, input).includes(marker)));
  results.push({ entry: name, js: sizesOf(code), css: sizesOf(css), modules: inputs.length, interactive });
  includedByEntry.set(name, included);
}

const interactiveEntries = results.filter((result) => result.interactive).map((result) => result.entry);
const includedSets = interactiveEntries.map((entry) => includedByEntry.get(entry)!);
const firstIncluded = includedSets[0] ?? {};
const commonModules = Object.keys(firstIncluded)
  .filter((input) => includedSets.every((included) => input in included))
  .map((input) => ({ module: path.relative(REPO, path.resolve(REPO, input)), bytes: firstIncluded[input] }))
  .sort((left, right) => right.bytes - left.bytes);
const shared = { entries: interactiveEntries.length, modules: commonModules.length, min: commonModules.reduce((sum, item) => sum + item.bytes, 0), list: commonModules };

const totals = {
  distIndexCss: sizesOf(indexCss),
  unownedCss: sizesOf(blocks.filter((block) => block.owner === null).map((block) => block.text).join('')),
  theme: sizesOf(await minifiedCss(cssFilesIn(path.join(PACKAGES, 'theme/src')))),
  tokens: sizesOf(await minifiedCss(cssFilesIn(path.join(PACKAGES, 'tokens/src')))),
};

results.sort((left, right) => right.js.gzip - left.js.gzip);

const file = writeResult('size', { results, totals, shared });

const row = (cells: (string | number)[]) => cells.map((value, index) => (index === 0 ? String(value).padEnd(24) : String(value).padStart(9))).join(' ');
console.log(row(['entry', 'js min', 'js gz', 'js br', 'css gz', 'css br', 'modules']));
for (const result of results) {
  console.log(row([result.entry, kb(result.js.min), kb(result.js.gzip), kb(result.js.brotli), kb(result.css.gzip), kb(result.css.brotli), result.modules]));
}
console.log('');
console.log(row(['fixed css', 'min', 'gz', 'br']));
for (const [name, sizes] of Object.entries(totals)) console.log(row([name, kb(sizes.min), kb(sizes.gzip), kb(sizes.brotli)]));
console.log('');
console.log(`shared runtime: ${shared.modules} modules common to ${shared.entries} interactive entries, ${kb(shared.min)} KB min`);
for (const item of commonModules.slice(0, 15)) console.log(`  ${kb(item.bytes).padStart(7)}  ${item.module}`);
console.log(`\n${file}`);

const limitOf = (bytes: number) => Math.ceil(bytes / 102.4) / 10;

const currentLimits = () => ({
  js: Object.fromEntries(results.map((result) => [result.entry, limitOf(result.js.gzip)])),
  css: Object.fromEntries(results.map((result) => [result.entry, limitOf(result.css.gzip)])),
  totals: { distIndexCss: limitOf(totals.distIndexCss.gzip), theme: limitOf(totals.theme.gzip), tokens: limitOf(totals.tokens.gzip) },
});

const args = readArgs();

if (args['update-limits']) {
  writeFileSync(LIMITS, `${JSON.stringify(currentLimits(), null, 2)}\n`);
  console.log(`limits written to ${LIMITS}`);
}

if (args.check) {
  const limits = JSON.parse(readFileSync(LIMITS, 'utf8')) as ReturnType<typeof currentLimits>;
  const current = currentLimits();
  const over: string[] = [];
  const under: string[] = [];
  for (const group of ['js', 'css', 'totals'] as const) {
    for (const [name, size] of Object.entries(current[group])) {
      const limit = (limits[group] as Record<string, number>)[name];
      if (limit === undefined) over.push(`${group} ${name}: ${size} KB has no limit`);
      else if (size > limit) over.push(`${group} ${name}: ${size} KB > ${limit} KB`);
      else if (size < limit) under.push(`${group} ${name}: ${size} KB < ${limit} KB`);
    }
  }
  if (under.length > 0) console.log(`\nsmaller than the limit, lower it with --update-limits:\n  ${under.join('\n  ')}`);
  if (over.length > 0) {
    console.error(`\nover the gzip limit:\n  ${over.join('\n  ')}`);
    process.exit(1);
  }
  console.log('\nall sizes within limits');
}
