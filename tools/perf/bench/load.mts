import { existsSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build as bundle } from 'esbuild';
import type { CDPSession, Page } from 'playwright';
import { build, type Rollup } from 'vite';
import type { Probe } from '../pages/probe.ts';
import { close, heapUsed, listOf, median, NETWORKS, open, readArgs, ROOT, serve, sleep, withLock, writeResult, type Session } from './browser.mts';

const PAGES = path.join(ROOT, 'pages');
const OUT = path.join(ROOT, 'dist/load');
const UI = path.resolve(ROOT, '../../packages/ui');
const VARIANTS = ['vega', 'native'] as const;
const QUIET = 2000;
const MUTATION_WINDOW = 1000;
const DEADLINE = 300_000;
const BYTE_KINDS: Record<string, 'html' | 'js' | 'css'> = { Document: 'html', Script: 'js', Stylesheet: 'css' };
const LOAD_METRICS = ['html', 'js', 'css', 'fcp', 'lcp', 'cls', 'hydrated', 'tbt', 'longestTask', 'commitsAfterHydration', 'hydrationMutations', 'mutations', 'heap'] as const;

type Variant = typeof VARIANTS[number];
type Step = [string, (page: Page) => Promise<unknown>];
type LoadSample = Record<typeof LOAD_METRICS[number], number> & { mutated: string[] };

interface Cell { name: string, network: string, cpu: number }
interface State extends Probe { hydrated: number | null, now: number }
interface SettledState extends State { hydrated: number }

const cellOf = (name: string): Cell => {
  const [network, cpu] = name.split('@');
  if (!(network in NETWORKS) || !cpu?.endsWith('x')) throw new Error(`unknown cell ${name}, expected <${Object.keys(NETWORKS).join('|')}>@<cpu>x`);
  return { name, network, cpu: Number(cpu.slice(0, -1)) };
};

const args = readArgs();
const pages = listOf(args.pages, ['signup', 'settings', 'people']);
const cells = listOf(args.cells, ['none@1x', 'fast3g@6x', 'slow3g@6x', 'slow3g@20x', 'none@20x']).map(cellOf);

const runsFor = (cell: Cell) => {
  if (args.runs) return Number(args.runs);
  if (cell.cpu >= 20) return 3;
  return 5;
};

const newestSource = (dir: string) => {
  let newest = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true, recursive: true })) {
    if (!entry.isFile() || /\.(stories|test)\./.test(entry.name)) continue;
    newest = Math.max(newest, statSync(path.join(entry.parentPath, entry.name)).mtimeMs);
  }
  return newest;
};

const assertBuiltUi = () => {
  const built = path.join(UI, 'dist/index.js');
  if (existsSync(built) && statSync(built).mtimeMs >= newestSource(path.join(UI, 'src'))) return;
  console.error('packages/ui/dist is missing or older than packages/ui/src; this suite measures the built package. Run: pnpm --filter @vega-ui/react... build');
  process.exit(1);
};

const buildProbe = async () => {
  const result = await bundle({ entryPoints: [path.join(PAGES, 'probe.ts')], bundle: true, write: false, format: 'iife', minify: true, target: 'es2022' });
  return result.outputFiles[0].text.trim();
};

const buildClient = async (name: string, variant: Variant) => {
  const outDir = path.join(OUT, `${name}-${variant}`);
  const output = await build({
    root: PAGES,
    configFile: false,
    logLevel: 'error',
    base: './',
    esbuild: { jsx: 'automatic' },
    build: { outDir, target: 'es2022', emptyOutDir: true, modulePreload: false, reportCompressedSize: false, chunkSizeWarningLimit: 100000, rollupOptions: { input: path.join(PAGES, name, `${variant}.tsx`) } },
  }) as Rollup.RollupOutput;
  const entry = output.output.find((item) => item.type === 'chunk' && item.isEntry) as Rollup.OutputChunk;
  return { outDir, script: entry.fileName, styles: [...(entry.viteMetadata?.importedCss ?? [])] };
};

const buildServer = async () => {
  const outDir = path.join(ROOT, 'dist/load-server');
  await build({
    root: PAGES,
    configFile: false,
    logLevel: 'error',
    esbuild: { jsx: 'automatic' },
    define: { 'process.env.NODE_ENV': '"production"' },
    ssr: { noExternal: true },
    build: { ssr: true, outDir, target: 'node22', emptyOutDir: true, minify: false, rollupOptions: { input: Object.fromEntries(pages.map((name) => [name, path.join(PAGES, name, 'server.tsx')])) } },
  });
  return outDir;
};

const htmlOf = ({ title, probe, styles, script, body }: { title: string, probe: string, styles: string[], script: string, body: string }) => `<!doctype html>
<html lang="en" class="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<script>${probe}</script>
${styles.map((file) => `<link rel="stylesheet" href="./${file}">`).join('\n')}
<script type="module" src="./${script}"></script>
</head>
<body><div id="app">${body}</div></body>
</html>
`;

const buildPages = async () => {
  assertBuiltUi();
  const probe = await buildProbe();
  const serverDir = await buildServer();
  for (const name of pages) {
    const server = await import(pathToFileURL(path.join(serverDir, `${name}.js`)).href) as Record<Variant, () => string>;
    for (const variant of VARIANTS) {
      const client = await buildClient(name, variant);
      writeFileSync(path.join(client.outDir, 'index.html'), htmlOf({ title: `${name} ${variant}`, probe, styles: client.styles, script: client.script, body: server[variant]() }));
    }
  }
};

const readState = (session: Session) => session.page.evaluate(() => ({
  ...(window as unknown as { probe: Probe }).probe,
  hydrated: performance.getEntriesByName('hydrated')[0]?.startTime ?? null,
  now: performance.now(),
})) as Promise<State>;

const lastActivity = (state: State, hydrated: number) => {
  const taskEnds = state.tasks.map((task) => task.start + task.duration);
  return Math.max(hydrated + MUTATION_WINDOW, ...taskEnds);
};

const settle = async (session: Session): Promise<SettledState> => {
  const deadline = Date.now() + DEADLINE;
  for (;;) {
    if (Date.now() > deadline) throw new Error('the page did not hydrate and settle in time');
    const state = await readState(session);
    if (state.hydrated === null) {
      await sleep(250);
      continue;
    }
    const quietFor = state.now - lastActivity(state, state.hydrated);
    if (quietFor >= QUIET) return { ...state, hydrated: state.hydrated };
    await sleep(Math.max(250, QUIET - quietFor));
  }
};

const trackBytes = (cdp: CDPSession) => {
  const kinds = new Map<string, 'html' | 'js' | 'css'>();
  const bytes = { html: 0, js: 0, css: 0 };
  cdp.on('Network.responseReceived', (event) => {
    const kind = BYTE_KINDS[event.type];
    if (kind) kinds.set(event.requestId, kind);
  });
  cdp.on('Network.loadingFinished', (event) => {
    const kind = kinds.get(event.requestId);
    if (kind) bytes[kind] += event.encodedDataLength;
  });
  return bytes;
};

const blockingTime = (tasks: Probe['tasks'], fcp: number) => {
  let total = 0;
  for (const task of tasks) {
    const blocking = task.start + task.duration - Math.max(task.start, fcp) - 50;
    if (blocking > 0) total += blocking;
  }
  return total;
};

const loadOnce = async (url: string, cell: Cell): Promise<LoadSample> => {
  const session = await open({ mobile: true, cpu: cell.cpu, network: NETWORKS[cell.network] });
  try {
    await session.cdp!.send('Network.enable');
    const bytes = trackBytes(session.cdp!);
    await session.page.goto(url, { waitUntil: 'load', timeout: DEADLINE });
    const state = await settle(session);
    const mutations = state.mutations.filter((mutation) => mutation.time <= state.hydrated + MUTATION_WINDOW);
    const heap = await heapUsed(session);
    return {
      html: bytes.html / 1024,
      js: bytes.js / 1024,
      css: bytes.css / 1024,
      fcp: state.fcp,
      lcp: state.lcp,
      cls: state.cls,
      hydrated: state.hydrated,
      tbt: blockingTime(state.tasks, state.fcp),
      longestTask: Math.max(0, ...state.tasks.map((task) => task.duration)),
      commitsAfterHydration: state.commits - 1,
      hydrationMutations: state.hydrationMutations,
      mutations: mutations.length,
      heap: heap === null ? NaN : heap / 1024,
      mutated: [...new Set(mutations.map((mutation) => mutation.description))],
    };
  } finally {
    await close(session);
  }
};

const summarizeLoad = (samples: LoadSample[]) => {
  const summary: Record<string, number | null | string[]> = { runs: samples.length };
  for (const metric of LOAD_METRICS) summary[metric] = median(samples.map((sample) => sample[metric]));
  summary.mutated = [...new Set(samples.flatMap((sample) => sample.mutated))].slice(0, 8);
  return summary;
};

const click = (selector: string) => (page: Page) => page.locator(selector).first().click();

const press = (key: string) => (page: Page) => page.keyboard.press(key);

const typeInto = (selector: string, text: string) => async (page: Page) => {
  await page.locator(selector).first().focus();
  await page.keyboard.press('End');
  await page.keyboard.type(text, { delay: 100 });
};

const clearInput = async (page: Page) => {
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.press('Backspace');
};

const pickNative = async (page: Page) => {
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
};

const selectSteps = (variant: Variant, combobox: string, option: string): Step[] => {
  if (variant === 'native') return [['select-open', click(combobox)], ['select-pick', pickNative]];
  return [['select-open', click(combobox)], ['select-pick', click(`role=option[name="${option}"]`)]];
};

const stepsOf = (name: string, variant: Variant): Step[] => {
  if (name === 'signup') {
    return [
      ['type', typeInto('#email', 'ada@northwind.io')],
      ['password-toggle', click('button[aria-label="Show password"]')],
      ...selectSteps(variant, '#team', '11–50 people'),
      ['checkbox', click('label:has-text("I agree")')],
      ['submit', click('button[type=submit]')],
    ];
  }
  if (name === 'settings') {
    return [
      ['type', typeInto('input[name=name]', ' Labs')],
      ...selectSteps(variant, 'role=combobox[name="Language"]', 'Deutsch'),
      ['combobox-type', typeInto('input[placeholder="Start typing a city"]', 'Eur')],
      ['combobox-close', press('Escape')],
      ['dialog-open', click('button:text-is("Invite")')],
      ['dialog-close', click('button:text-is("Cancel")')],
      ['menu-open', click('button[aria-label="Account"]')],
      ['menu-close', press('Escape')],
      ['tab', click('[role=tab]:text-is("Notifications")')],
      ['switch', click('label:text-is("Mentions")')],
      ['switch', click('label:text-is("Weekly digest")')],
      ['tab', click('[role=tab]:text-is("General")')],
      ['submit', click('button:text-is("Save changes")')],
    ];
  }
  return [
    ['search-type', typeInto('input[type=search]', 'ana')],
    ['search-clear', clearInput],
    ['checkbox', click(variant === 'vega' ? 'tbody tr:nth-child(3) td:first-child label' : 'tbody tr:nth-child(3) input[type=checkbox]')],
    ['menu-open', click('tbody tr:nth-child(5) button[aria-label^="Actions"]')],
    ['menu-close', press('Escape')],
    ['paginate', click('nav[aria-label=Pages] a:text-is("2")')],
    ...selectSteps(variant, 'role=combobox[name="Role"]', 'Editor'),
  ];
};

const now = (session: Session) => session.page.evaluate(() => performance.now());

const afterPaint = (session: Session) => session.page.evaluate(() => new Promise<void>((resolve) => {
  requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 50)));
}));

const interactionsBetween = (events: Probe['events'], start: number, end: number) => {
  const longest = new Map<number, number>();
  for (const event of events) {
    if (event.start < start || event.start > end) continue;
    longest.set(event.id, Math.max(longest.get(event.id) ?? 0, event.duration));
  }
  if (longest.size === 0) return [0];
  return [...longest.values()];
};

const interactOnce = async (url: string, cell: Cell, steps: Step[]) => {
  const session = await open({ mobile: true, cpu: cell.cpu });
  const durations: Record<string, number[]> = {};
  const failures: Record<string, string> = {};
  try {
    await session.page.goto(url, { waitUntil: 'load', timeout: DEADLINE });
    await settle(session);
    session.page.setDefaultTimeout(15_000);
    for (const [name, action] of steps) {
      const start = await now(session);
      try {
        await action(session.page);
      } catch (error) {
        failures[name] = String(error).split('\n')[0];
      }
      await afterPaint(session);
      await sleep(250);
      await afterPaint(session);
      const end = await now(session);
      const state = await readState(session);
      durations[name] = [...(durations[name] ?? []), ...interactionsBetween(state.events, start, end)];
    }
    return { durations, failures };
  } finally {
    await close(session);
  }
};

const percentile = (values: number[], fraction: number) => {
  const sorted = [...values].sort((left, right) => left - right);
  return sorted[Math.min(sorted.length - 1, Math.ceil(fraction * sorted.length) - 1)];
};

const pad = (rows: string[][]) => {
  const widths = rows[0].map((_, column) => Math.max(...rows.map((row) => row[column].length)));
  return rows.map((row) => row.map((value, column) => value.padEnd(widths[column])).join('  ')).join('\n');
};

const fixed = (value: unknown, digits = 0) => (typeof value === 'number' ? value.toFixed(digits) : '-');

const printLoad = (rows: Record<string, unknown>[], cell: string) => {
  const header = ['page', 'variant', 'html KB', 'js KB', 'css KB', 'fcp', 'lcp', 'cls', 'hydrated', 'tbt', 'longest', 'commits+', 'mutations@hydration', 'mutations+', 'heap KB'];
  const lines = rows.filter((row) => row.cell === cell).map((row) => [
    String(row.page), String(row.variant), fixed(row.html, 1), fixed(row.js, 1), fixed(row.css, 1), fixed(row.fcp), fixed(row.lcp), fixed(row.cls, 3),
    fixed(row.hydrated), fixed(row.tbt), fixed(row.longestTask), fixed(row.commitsAfterHydration), fixed(row.hydrationMutations), fixed(row.mutations), fixed(row.heap),
  ]);
  console.log(`\nload ${cell} (median ms)\n${pad([header, ...lines])}`);
};

const latency = (value: number | undefined) => {
  if (value === undefined) return '-';
  if (value === 0) return '<16';
  return String(Math.round(value));
};

const printInteractions = (rows: Record<string, unknown>[], cell: string, name: string) => {
  const own = rows.filter((row) => row.cell === cell && row.page === name);
  const interactions = [...new Set(own.map((row) => String(row.interaction)))];
  const cellOfVariant = (interaction: string, variant: Variant) => {
    const row = own.find((item) => item.interaction === interaction && item.variant === variant);
    if (!row) return '-';
    const failed = row.failures ? ` (${row.failures} failed)` : '';
    return `${latency(row.p98 as number)}/${latency(row.max as number)}${failed}`;
  };
  const lines = interactions.map((interaction) => [interaction, cellOfVariant(interaction, 'vega'), cellOfVariant(interaction, 'native')]);
  console.log(`\ninteractions ${name} ${cell} (p98/max ms)\n${pad([['interaction', 'vega', 'native'], ...lines])}`);
};

const measureLoad = async (url: string) => {
  const rows: Record<string, unknown>[] = [];
  for (const cell of cells) {
    const samples = new Map<string, LoadSample[]>();
    for (let run = 0; run < runsFor(cell); run += 1) {
      for (const name of pages) {
        for (const variant of VARIANTS) {
          const key = `${name}-${variant}`;
          samples.set(key, [...(samples.get(key) ?? []), await loadOnce(`${url}/${key}/`, cell)]);
        }
      }
    }
    for (const name of pages) {
      for (const variant of VARIANTS) rows.push({ page: name, cell: cell.name, variant, ...summarizeLoad(samples.get(`${name}-${variant}`) ?? []) });
    }
    printLoad(rows, cell.name);
  }
  return rows;
};

const measureInteractions = async (url: string) => {
  const rows: Record<string, unknown>[] = [];
  if (args.interactions === 'false') return rows;
  for (const cell of cells.filter((item) => item.network === 'none')) {
    for (const name of pages) {
      for (const variant of VARIANTS) {
        const durations: Record<string, number[]> = {};
        const failures: Record<string, number> = {};
        for (let run = 0; run < runsFor(cell); run += 1) {
          const result = await interactOnce(`${url}/${name}-${variant}/`, cell, stepsOf(name, variant));
          for (const [interaction, values] of Object.entries(result.durations)) durations[interaction] = [...(durations[interaction] ?? []), ...values];
          for (const [interaction, message] of Object.entries(result.failures)) {
            failures[interaction] = (failures[interaction] ?? 0) + 1;
            console.error(`${name}-${variant} ${interaction}: ${message}`);
          }
        }
        for (const [interaction, values] of Object.entries(durations)) {
          rows.push({ page: name, cell: cell.name, variant, interaction, count: values.length, p98: percentile(values, 0.98), max: Math.max(...values), failures: failures[interaction] ?? 0 });
        }
      }
      printInteractions(rows, cell.name, name);
    }
  }
  return rows;
};

await buildPages();
const server = await serve(OUT, { compress: true });
try {
  const result = await withLock('load', async () => ({ load: await measureLoad(server.url), interactions: await measureInteractions(server.url) }));
  console.log(`\n${writeResult('load', { cells: cells.map((cell) => cell.name), ...result })}`);
} finally {
  server.close();
}
