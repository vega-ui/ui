import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';
import { build, transform, type Metafile, type Plugin } from 'esbuild';
const ROOT = path.resolve(import.meta.dirname, '..');
const REPO = path.resolve(ROOT, '../..');
const PACKAGES = path.join(REPO, 'packages');
const UI = path.join(PACKAGES, 'ui');
const DIST = path.join(UI, 'dist');
const BUILT_PACKAGES = ['ui', 'core', 'widgets', 'utils', 'hooks', 'i18n'];
const INTERACTIVE = [`${path.sep}packages${path.sep}core${path.sep}`, `${path.sep}packages${path.sep}widgets${path.sep}`];
const LIMITS = path.join(ROOT, 'limits.json');
const PAGES = path.join(ROOT, 'pages');
const LIBRARY = '@vega-ui/react';
const NAMED_IMPORTS = /import\s*\{([^}]*)\}\s*from\s*'([^']+)'/g;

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
    execSync('pnpm --filter "@vega-ui/react..." build', { cwd: REPO, stdio: 'inherit' });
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

const RESOLVING = 'resolving';

const RUNTIME = '@runtime/';
const RUNTIME_IMPORTS = /import\{([^}]*)\}from"@runtime\/(\d+)"/g;

const runtimeExternal = (runtime: readonly string[]): Plugin => ({
  name: 'runtime-external',
  setup(builder) {
    builder.onResolve({ filter: /.*/ }, async (args) => {
      if (args.pluginData === RESOLVING) return undefined;
      const resolved = await builder.resolve(args.path, { kind: args.kind, importer: args.importer, resolveDir: args.resolveDir, pluginData: RESOLVING });
      if (runtime.includes(resolved.path)) return { path: `${RUNTIME}${runtime.indexOf(resolved.path)}`, external: true };
      return { path: resolved.path, external: resolved.external, namespace: resolved.namespace, sideEffects: resolved.sideEffects };
    });
  },
});

const bundle = async (contents: string, runtime: readonly string[] = []) => {
  const result = await build({
    stdin: { contents, resolveDir: UI, loader: 'js' },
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
    plugins: runtime.length === 0 ? [] : [runtimeExternal(runtime)],
  });
  return { code: result.outputFiles[0].text, metafile: result.metafile };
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

const reExport = (file: string) => `export * from ${JSON.stringify(file)};`;

const results: { entry: string, js: Sizes, modules: number, interactive: boolean, increment?: Sizes }[] = [];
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
  const { code, metafile } = await bundle(reExport(file));
  const included = includedOf(metafile);
  const inputs = Object.keys(included);
  const interactive = name !== '.' && inputs.some((input) => INTERACTIVE.some((marker) => path.resolve(REPO, input).includes(marker)));
  results.push({ entry: name, js: sizesOf(code), modules: inputs.length, interactive });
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

const runtimeFiles = commonModules.map((item) => path.resolve(REPO, item.module));
const interactiveResults = results.filter((item) => item.interactive);

const runtimeNamesOf = async (entry: string) => {
  const names = runtimeFiles.map(() => new Set<string>());
  const { code } = await bundle(reExport(path.join(DIST, entry, 'index.js')), runtimeFiles);
  for (const [, list, index] of code.matchAll(RUNTIME_IMPORTS)) {
    for (const specifier of list.split(',')) names[Number(index)].add(specifier.split(' as ')[0].trim());
  }
  return names;
};

const usedByEntry = await Promise.all(interactiveResults.map((result) => runtimeNamesOf(result.entry)));
const runtimeNames = runtimeFiles.map((_, index) => [...usedByEntry[0][index]].filter((name) => usedByEntry.every((used) => used[index].has(name))));

const runtimeSource = runtimeFiles
  .map((file, index) => (runtimeNames[index].length === 0 ? '' : `export { ${runtimeNames[index].map((name, position) => `${name} as runtime${index}_${position}`).join(', ')} } from ${JSON.stringify(file)};`))
  .join('\n');
const runtime = sizesOf((await bundle(runtimeSource)).code);

const difference = (whole: Sizes, part: Sizes): Sizes => ({ min: whole.min - part.min, gzip: whole.gzip - part.gzip, brotli: whole.brotli - part.brotli });

for (const result of interactiveResults) {
  const withRuntime = sizesOf((await bundle(`${runtimeSource}\n${reExport(path.join(DIST, result.entry, 'index.js'))}`)).code);
  result.increment = difference(withRuntime, runtime);
}

const libraryNamesOf = (file: string, visited = new Set<string>()): Set<string> => {
  const names = new Set<string>();
  if (visited.has(file) || !existsSync(file)) return names;
  visited.add(file);

  for (const [, list, source] of readFileSync(file, 'utf8').matchAll(NAMED_IMPORTS)) {
    if (source.startsWith('.')) {
      for (const name of libraryNamesOf(path.resolve(path.dirname(file), source), visited)) names.add(name);
      continue;
    }
    if (source !== LIBRARY) continue;
    for (const specifier of list.split(',').map((item) => item.trim())) {
      if (specifier === '' || specifier.startsWith('type ')) continue;
      names.add(specifier.split(/\s+as\s+/)[0]);
    }
  }
  return names;
};

const pages: { page: string, js: Sizes }[] = [];
for (const page of readdirSync(PAGES).filter((name) => existsSync(path.join(PAGES, name, 'page.tsx')))) {
  const names = [...libraryNamesOf(path.join(PAGES, page, 'page.tsx'))];
  const { code } = await bundle(`export { ${names.join(', ')} } from ${JSON.stringify(path.join(DIST, 'index.js'))};`);
  pages.push({ page, js: sizesOf(code) });
}

const totals = {
  distIndexCss: sizesOf(indexCss),
  theme: sizesOf(await minifiedCss(cssFilesIn(path.join(PACKAGES, 'theme/src')))),
  tokens: sizesOf(await minifiedCss(cssFilesIn(path.join(PACKAGES, 'tokens/src')))),
};

results.sort((left, right) => right.js.gzip - left.js.gzip);

const row = (cells: (string | number)[]) => cells.map((value, index) => (index === 0 ? String(value).padEnd(24) : String(value).padStart(9))).join(' ');
console.log(row(['entry', 'js min', 'js gz', 'js br', 'incr gz', 'modules']));
for (const result of results) {
  console.log(row([result.entry, kb(result.js.min), kb(result.js.gzip), kb(result.js.brotli), result.increment ? kb(result.increment.gzip) : '-', result.modules]));
}
console.log('');
console.log(row(['fixed css', 'min', 'gz', 'br']));
for (const [name, sizes] of Object.entries(totals)) console.log(row([name, kb(sizes.min), kb(sizes.gzip), kb(sizes.brotli)]));
console.log('');
console.log(`shared runtime: ${shared.modules} modules common to ${shared.entries} interactive entries, ${kb(runtime.min)} KB min, ${kb(runtime.gzip)} KB gz; incr gz = an entry on top of it`);
for (const item of commonModules.slice(0, 15)) console.log(`  ${kb(item.bytes).padStart(7)}  ${item.module}`);
console.log('');
console.log(row(['page', 'js gz']));
for (const { page, js } of pages) console.log(row([page, kb(js.gzip)]));

const SLACK_BYTES = 20;

const limitOf = (bytes: number) => Math.ceil(bytes / 102.4) / 10;

const gzipBytes = (): Record<string, Record<string, number>> => ({
  js: Object.fromEntries(results.map((result) => [result.entry, result.js.gzip])),
  increment: Object.fromEntries(results.flatMap((result) => (result.increment ? [[result.entry, result.increment.gzip]] : []))),
  pages: Object.fromEntries(pages.map(({ page, js }) => [`${page} js`, js.gzip])),
  totals: { runtime: runtime.gzip, distIndexCss: totals.distIndexCss.gzip, theme: totals.theme.gzip, tokens: totals.tokens.gzip },
});

const limitsOf = (bytes: Record<string, Record<string, number>>) => Object.fromEntries(
  Object.entries(bytes).map(([group, sizes]) => [group, Object.fromEntries(Object.entries(sizes).map(([name, size]) => [name, limitOf(size)]))]),
);

const flags = new Set(process.argv.slice(2));

if (flags.has('--update-limits')) {
  writeFileSync(LIMITS, `${JSON.stringify(limitsOf(gzipBytes()), null, 2)}\n`);
  console.log(`limits written to ${LIMITS}`);
}

if (flags.has('--check')) {
  const limits = JSON.parse(readFileSync(LIMITS, 'utf8')) as Record<string, Record<string, number> | undefined>;
  const over: string[] = [];
  const under: string[] = [];
  for (const [group, sizes] of Object.entries(gzipBytes())) {
    for (const [name, bytes] of Object.entries(sizes)) {
      const size = limitOf(bytes);
      const limit = limits[group]?.[name];
      if (limit === undefined) over.push(`${group} ${name}: ${size} KB has no limit`);
      else if (bytes > limit * 1024 + SLACK_BYTES) over.push(`${group} ${name}: ${size} KB > ${limit} KB`);
      else if (size < limit) under.push(`${group} ${name}: ${size} KB < ${limit} KB`);
    }
  }
  if (under.length > 0) console.log(`\nsmaller than the limit, lower it with --update-limits:\n  ${under.join('\n  ')}`);
  if (over.length > 0) {
    console.error(`\nover the gzip limit by more than ${SLACK_BYTES} bytes:\n  ${over.join('\n  ')}`);
    process.exit(1);
  }
  console.log('\nall sizes within limits');
}
