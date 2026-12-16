import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { cpus, platform, release, tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const here = new URL('.', import.meta.url).pathname;
const docs = resolve(here, '../..');
const repo = resolve(docs, '../..');
const requireFromUi = createRequire(join(repo, 'packages/ui/package.json'));
const requireFromDocs = createRequire(join(docs, 'package.json'));
const engines: typeof import('playwright') = requireFromUi('playwright');
const esbuild: typeof import('esbuild') = requireFromDocs('esbuild');
const { build }: { build: (config: object) => Promise<unknown> } = await import(requireFromUi.resolve('vite'));

const RELEASE = '3.0';
type Side = 'before' | 'after'
type Measured = { time: number, renders: number, mutations: number | null } | null
type Meta = { key: string, component: string, scale: number | null, action: string }
type Results = { version: string, isolated: boolean, meta: Meta[], scenarios: Record<string, Record<Side, Measured>> }

declare global {
  interface Window {
    bench: {
      scenarios: () => Meta[]
      run: (key: string, runs: number) => Promise<Measured>
    }
  }
}

const SIDES: Side[] = ['before', 'after'];
const MOUNT_RUNS = 10;
const ACTION_RUNS = 20;
const ENGINES = ['chromium', 'firefox', 'webkit'] as const;
const PORT = 4789;
const PAIRS: Record<string, string> = { DataGrid: 'Grid' };
const REACT = ['react', 'react-dom', 'react/*', 'react-dom/*'];
const CSS_TARGET = ['es2020', 'edge88', 'firefox78', 'chrome87', 'safari14'];
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

const git = (...args: string[]) => execFileSync('git', args, { cwd: repo, encoding: 'utf8' }).trim();
const run = (command: string, args: string[], cwd: string) => execFileSync(command, args, { cwd, stdio: 'inherit' });
const dirOf = (name: string) => resolve(requireFromUi.resolve(`${name}/package.json`), '..');

const readPreviousTag = () => {
  const previous = Number(RELEASE.split('.')[0]) - 1;

  return git('tag', '--list', `@vega-ui/react@${previous}.*`, '--sort=-v:refname').split('\n')[0];
};

const preparePrevious = (tag: string) => {
  const tree = join(tmpdir(), 'vega-ui-perf', tag.replace(/[^\w.-]/g, '_'));
  if (!existsSync(join(tree, 'packages/ui/dist'))) {
    rmSync(tree, { recursive: true, force: true });
    mkdirSync(tree, { recursive: true });
    execFileSync('sh', ['-c', `git archive ${JSON.stringify(tag)} | tar -x -C ${JSON.stringify(tree)}`], { cwd: repo });
    run('pnpm', ['install', '--frozen-lockfile', '--prefer-offline'], tree);
    run('pnpm', ['build'], tree);
  }

  return tree;
};

const buildHarness = async (tree: string, side: Side, outDir: string) => {
  const storybook = resolve(createRequire(requireFromUi.resolve('@storybook/react-vite/package.json', { paths: [repo] })).resolve('@storybook/react/package.json'), '..');
  await build({
    root: here,
    logLevel: 'error',
    configFile: false,
    base: './',
    esbuild: { jsx: 'automatic' },
    define: { 'process.env.NODE_ENV': '"production"' },
    resolve: {
      alias: [
        { find: '@lib', replacement: join(tree, 'packages/ui/src') },
        { find: '@theme', replacement: join(tree, 'packages/theme/src/index.css') },
        { find: '@scenarios', replacement: join(here, 'scenarios', `${side}.tsx`) },
        { find: /^react$/, replacement: dirOf('react') },
        { find: /^react\/(.*)$/, replacement: `${dirOf('react')}/$1` },
        { find: /^react-dom$/, replacement: dirOf('react-dom') },
        { find: /^react-dom\/(.*)$/, replacement: `${dirOf('react-dom')}/$1` },
        { find: '@storybook/react', replacement: storybook },
      ],
    },
    build: { outDir, emptyOutDir: true, minify: true, reportCompressedSize: false, chunkSizeWarningLimit: 100000 },
  });
};

const serve = (root: string) => createServer(async (request, response) => {
  const requested = join(root, decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname));
  const path = requested.endsWith('/') ? join(requested, 'index.html') : requested;
  try {
    const body = await readFile(path);
    response.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream', 'cross-origin-opener-policy': 'same-origin', 'cross-origin-embedder-policy': 'require-corp' });
    response.end(body);
  } catch {
    response.writeHead(404);
    response.end();
  }
}).listen(PORT);

const benchmark = async (root: string) => {
  const server = serve(root);
  const results: Record<string, Results> = {};
  for (const engineName of ENGINES) {
    const browser = await engines[engineName].launch();
    const open = async (side: Side) => {
      const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
      await page.goto(`http://localhost:${PORT}/${side}/`);
      await page.waitForFunction(() => document.title === 'ready', null, { timeout: 120000 });

      return page;
    };
    const pages = { before: await open('before'), after: await open('after') };
    const meta = await pages.after.evaluate(() => window.bench.scenarios());
    results[engineName] = { version: browser.version(), isolated: await pages.after.evaluate(() => crossOriginIsolated), meta, scenarios: {} };
    for (const { key } of meta) {
      const runs = key.endsWith('-mount') ? MOUNT_RUNS : ACTION_RUNS;
      const entry = {} as Record<Side, Measured>;
      for (const side of SIDES) {
        entry[side] = await pages[side].evaluate(([scenario, count]: [string, number]) => window.bench.run(scenario, count), [key, runs] as [string, number]);
      }
      results[engineName].scenarios[key] = entry;
      process.stdout.write(`${engineName}:${key} `);
    }
    await browser.close();
  }
  server.close();
  process.stdout.write('\n');

  return results;
};

const bundle = async (tree: string, contents: string, external: string[]) => {
  const uiDir = join(tree, 'packages/ui');
  const result = await esbuild.build({ stdin: { contents, resolveDir: uiDir, loader: 'js' }, bundle: true, minify: true, format: 'esm', platform: 'browser', write: false, metafile: true, outfile: 'out.js', external, absWorkingDir: uiDir, logLevel: 'silent' });
  const js = result.outputFiles[0].text;
  const inputs = Object.keys(result.metafile.inputs).map((input) => resolve(uiDir, input));
  const modules = inputs.filter((input) => input.startsWith(join(uiDir, 'dist')) && input.endsWith('.module.css.js'))
    .map((input) => input.replace(join(uiDir, 'dist'), join(uiDir, 'src')).replace(/\.js$/, ''))
    .filter((file) => existsSync(file));
  const css = modules.length === 0 ? '' : (await esbuild.build({ stdin: { contents: modules.map((file) => `@import ${JSON.stringify(file)};`).join('\n'), loader: 'css', resolveDir: uiDir }, bundle: true, minify: true, target: CSS_TARGET, loader: { '.css': 'local-css' }, write: false, outfile: 'out.css', logLevel: 'silent' })).outputFiles[0].text;

  return gzipSync(js).length + (css ? gzipSync(css).length : 0);
};

const entryOf = (tree: string, dir: string) => join(tree, 'packages/ui/dist', dir, 'index.js');

const measureSizes = async (trees: Record<Side, string>, pairs: Record<Side, string>[]) => {
  const library = {} as Record<Side, number>;
  for (const side of SIDES) {
    const contents = pairs.map((pair) => `export * as ${pair[side]} from ${JSON.stringify(entryOf(trees[side], pair[side]))};`).join('\n');
    library[side] = await bundle(trees[side], contents, REACT);
  }
  const alone: Record<string, Record<Side, number>> = {};
  for (const pair of pairs) {
    alone[pair.after] = {} as Record<Side, number>;
    for (const side of SIDES) {
      alone[pair.after][side] = await bundle(trees[side], `export * from ${JSON.stringify(entryOf(trees[side], pair[side]))};`, REACT);
    }
  }

  return { library, alone };
};

const effective = (measured: Measured) => measured !== null && measured.mutations !== 0;

const summarize = ({ tag, results, sizes }: { tag: string, results: Record<string, Results>, sizes: Awaited<ReturnType<typeof measureSizes>> }) => {
  const { meta, scenarios: first } = results[ENGINES[0]];
  const kept = meta.filter(({ key }) => ENGINES.every((engine) => SIDES.every((side) => effective(results[engine].scenarios[key][side]))));

  return {
    previous: tag.replace('@vega-ui/react@', ''),
    measured: new Date().toISOString().slice(0, 10),
    machine: { cpu: cpus()[0].model, os: `${platform()} ${release()}` },
    method: { mountRuns: MOUNT_RUNS, actionRuns: ACTION_RUNS, statistic: 'median' },
    browsers: Object.fromEntries(ENGINES.map((engine) => [engine, results[engine].version])),
    library: sizes.library,
    sizes: sizes.alone,
    dropped: meta.filter((entry) => !kept.includes(entry)).map(({ key }) => key),
    scenarios: kept.map(({ key, component, scale, action }) => ({
      key,
      component,
      scale,
      action,
      renders: { before: first[key].before!.renders, after: first[key].after!.renders },
      engines: Object.fromEntries(ENGINES.map((engine) => [engine, { before: results[engine].scenarios[key].before!.time, after: results[engine].scenarios[key].after!.time }])),
    })),
  };
};

const readPairs = (trees: Record<Side, string>) => readdirSync(join(trees.before, 'packages/ui/src'))
  .map((before) => ({ before, after: PAIRS[before] ?? before }))
  .filter((pair) => SIDES.every((side) => existsSync(join(trees[side], 'packages/ui/src', pair[side], `${pair[side]}.stories.tsx`))));

const tag = readPreviousTag();
const trees: Record<Side, string> = { before: preparePrevious(tag), after: repo };
const output = join(tmpdir(), 'vega-ui-perf', 'harness');
for (const side of SIDES) await buildHarness(trees[side], side, join(output, side));
const results = await benchmark(output);
writeFileSync(join(output, 'raw.json'), JSON.stringify(results, null, 2));
const sizes = await measureSizes(trees, readPairs(trees));
writeFileSync(join(docs, 'lib/release-perf.json'), `${JSON.stringify(summarize({ tag, results, sizes }), null, 2)}\n`);
console.log('written lib/release-perf.json');
