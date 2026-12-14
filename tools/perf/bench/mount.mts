import path from 'node:path';
import { chromium, firefox, webkit, type Browser } from 'playwright';
import { buildApp, heapUsed, listOf, median, perf, readArgs, ROOT, round, serve, withLock, writeResult, type Engine, type Session } from './browser.mts';

interface Census {
  mutationObservers: number
  resizeObservers: number
  documentListeners: number
  windowListeners: number
  documentListenerTypes: Record<string, number>
  runningAnimations: number
  elements: number
}

interface Renders { commits: number, components: number }

const MANY = [1, 100, 1000];
const SINGLE = [1];

const COUNTS: Record<string, number[]> = {
  listbox: [1000, 10000],
  selectOptions: [1000, 10000],
  comboboxOptions: [1000],
  menuItems: [50],
  grid: [500],
  table: [1000],
  tree: [1000],
  form: [200],
  calendar: SINGLE,
  dayPicker: SINGLE,
  monthPicker: SINGLE,
  yearPicker: SINGLE,
  wheelPicker: SINGLE,
  colorPicker: SINGLE,
};

const THROTTLED_CAP = 100;
const VARIANTS = ['vega', 'twin', 'native'];
const ENGINES = { chromium, firefox, webkit };

const args = readArgs();
const engine = (args.engine ?? 'chromium') as Engine;
const cpus = listOf(args.cpu, ['1', '20']).map(Number);
const runs = Number(args.runs ?? 5);
const only = args.only ? listOf(args.only, []) : null;
const countsOverride = args.counts ? listOf(args.counts, []).map(Number) : null;

const countsOf = (scenario: string, cpu: number) => {
  const counts = countsOverride ?? COUNTS[scenario] ?? MANY;
  if (cpu < 20) return counts;
  return [...new Set(counts.map((count) => Math.min(count, THROTTLED_CAP)))];
};

const perInstance = (before: Census, after: Census, count: number) => {
  const types: Record<string, number | null> = {};
  for (const type of new Set([...Object.keys(before.documentListenerTypes), ...Object.keys(after.documentListenerTypes)])) {
    const delta = (after.documentListenerTypes[type] ?? 0) - (before.documentListenerTypes[type] ?? 0);
    if (delta !== 0) types[type] = round(delta / count, 3);
  }
  return {
    mutationObservers: round((after.mutationObservers - before.mutationObservers) / count, 3),
    resizeObservers: round((after.resizeObservers - before.resizeObservers) / count, 3),
    documentListeners: round((after.documentListeners - before.documentListeners) / count, 3),
    documentListenerTypes: types,
    windowListeners: round((after.windowListeners - before.windowListeners) / count, 3),
    elements: round((after.elements - before.elements) / count, 2),
  };
};

const openPage = async (browser: Browser, url: string, hash: string, cpu: number): Promise<Session & { errors: string[] }> => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(String(error).slice(0, 300)));
  await page.goto(`${url}/?manual#${hash}`);
  await page.waitForFunction(() => document.title === 'ready', null, { timeout: 120_000 });
  if (engine !== 'chromium') return { browser, page, cdp: null, errors };
  const cdp = await context.newCDPSession(page);
  if (cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  return { browser, page, cdp, errors };
};

const measure = async (session: Session, variant: string, count: number) => {
  for (let warmup = 0; warmup < 2; warmup += 1) {
    await perf<number>(session, 'mount');
    await perf<number>(session, 'unmount');
  }

  const mountRuns: number[] = [];
  const unmountRuns: number[] = [];
  for (let run = 0; run < runs; run += 1) {
    mountRuns.push(await perf<number>(session, 'mount'));
    unmountRuns.push(await perf<number>(session, 'unmount'));
  }

  await perf(session, 'idle');
  const heapBefore = await heapUsed(session);
  const censusBefore = await perf<Census>(session, 'census');
  const rendersBefore = await perf<Renders>(session, 'renders');
  await perf<number>(session, 'mount');
  const rendersAfter = await perf<Renders>(session, 'renders');
  const censusAfter = await perf<Census>(session, 'census');
  const heapAfter = await heapUsed(session);
  await perf(session, 'idle', 1000);
  const idle = await perf<Census>(session, 'census');
  await perf<number>(session, 'unmount');

  const heapKB = heapBefore === null || heapAfter === null ? null : round((heapAfter - heapBefore) / count / 1024, 2);
  const renders = variant === 'twin' ? null : { commits: rendersAfter.commits - rendersBefore.commits, components: rendersAfter.components - rendersBefore.components };

  return {
    mount: round(median(mountRuns), 2),
    unmount: round(median(unmountRuns), 2),
    mountRuns: mountRuns.map((value) => round(value, 2)),
    unmountRuns: unmountRuns.map((value) => round(value, 2)),
    perInstance: { ...perInstance(censusBefore, censusAfter, count), heapKB },
    renders,
    idleAnimations: idle.runningAnimations,
  };
};

type Measured = Awaited<ReturnType<typeof measure>> & { errors: string[] }

interface Row {
  scenario: string
  count: number
  cpu: number
  variants: Record<string, Measured | { error: string }>
}

const isMeasured = (value: Measured | { error: string } | undefined): value is Measured => value !== undefined && !('error' in value);

const ratio = (top: number | null | undefined, bottom: number | null | undefined) => {
  if (!top || !bottom) return null;
  return round(top / bottom, 2);
};

const cell = (value: number | string | null | undefined, width: number) => String(value ?? '-').padStart(width);

const printHeader = () => {
  const header = ['scenario'.padEnd(22), cell('count', 6), cell('cpu', 4), cell('vega', 9), cell('twin', 9), cell('native', 9), cell('v/t', 6), cell('v/n', 6), cell('unmount', 8), cell('obs', 6), cell('doc', 6), cell('heapKB', 8)];
  console.log(header.join(' '));
};

const printRow = (row: Row) => {
  const vega = row.variants.vega;
  const twin = row.variants.twin;
  const native = row.variants.native;
  const vegaMount = isMeasured(vega) ? vega.mount : null;
  const twinMount = isMeasured(twin) ? twin.mount : null;
  const nativeMount = isMeasured(native) ? native.mount : null;
  const observers = isMeasured(vega) ? round((vega.perInstance.mutationObservers ?? 0) + (vega.perInstance.resizeObservers ?? 0), 3) : null;
  const line = [
    row.scenario.padEnd(22),
    cell(row.count, 6),
    cell(row.cpu, 4),
    cell(isMeasured(vega) ? vegaMount : 'error', 9),
    cell(twinMount, 9),
    cell(nativeMount, 9),
    cell(ratio(vegaMount, twinMount), 6),
    cell(ratio(vegaMount, nativeMount), 6),
    cell(isMeasured(vega) ? vega.unmount : null, 8),
    cell(observers, 6),
    cell(isMeasured(vega) ? vega.perInstance.documentListeners : null, 6),
    cell(isMeasured(vega) ? vega.perInstance.heapKB : null, 8),
  ];
  console.log(line.join(' '));
  for (const [variant, result] of Object.entries(row.variants)) {
    if (!isMeasured(result)) console.log(`  ${variant}: ${result.error}`);
    else if (result.errors.length > 0) console.log(`  ${variant}: ${result.errors.join(' | ')}`);
  }
};

const run = async () => {
  const outDir = await buildApp({ outDir: path.join(ROOT, 'dist/mount') });
  const server = await serve(outDir);
  const browser = await ENGINES[engine].launch({ headless: true });
  const rows: Row[] = [];

  try {
    const probe = await openPage(browser, server.url, 'none/vega/1', 1);
    const names = await perf<string[]>(probe, 'names');
    await probe.page.context().close();
    const scenarios = only ? names.filter((name) => only.includes(name)) : names;
    const unknown = only ? only.filter((name) => !names.includes(name)) : [];
    if (unknown.length > 0) console.error(`unknown scenarios: ${unknown.join(', ')}`);

    printHeader();
    for (const cpu of cpus) {
      if (cpu > 1 && engine !== 'chromium') {
        console.error(`cpu ${cpu}x needs chromium, skipped`);
        continue;
      }
      for (const scenario of scenarios) {
        for (const count of countsOf(scenario, cpu)) {
          const row: Row = { scenario, count, cpu, variants: {} };
          for (const variant of VARIANTS) {
            const session = await openPage(browser, server.url, `${scenario}/${variant}/${count}`, cpu);
            try {
              if (!(await perf<boolean>(session, 'exists'))) continue;
              row.variants[variant] = { ...(await measure(session, variant, count)), errors: session.errors };
            } catch (error) {
              row.variants[variant] = { error: String(error).slice(0, 300) };
            } finally {
              await session.page.context().close();
            }
          }
          rows.push(row);
          printRow(row);
        }
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  return rows;
};

const rows = await withLock('mount', run);
const file = writeResult('mount', { engine, runs, cpus, rows });
console.log('');
printHeader();
for (const row of rows) printRow(row);
console.log(`\n${file}`);
