import path from 'node:path';
import { buildApp, centerOf, clickAt, close, keyDown, keyUp, listOf, median, openScenario, perf, readArgs, ROOT, round, serve, sleep, withLock, writeResult, type Session } from './browser.mts';
import { analyzeMotion, recordTrace } from './trace.mts';

type Variant = 'vega' | 'native'

interface Point { x: number, y: number }

interface MotionCase {
  id: string
  scenario: string
  count: number
  variants: Variant[]
  prepare?: (session: Session) => Promise<void>
  trigger?: (session: Session) => Promise<void>
  window: number
}

interface ExitCase {
  id: string
  scenario: string
  variants: Variant[]
  trigger: string
}

const BOTH: Variant[] = ['vega', 'native'];
const VEGA: Variant[] = ['vega'];
const PARKED: Point = { x: 1270, y: 890 };
const HOVER_SETTLE_MS = 300;
const OPEN_SETTLE_MS = 1000;
const IDLE_WINDOW = 2000;
const BACKGROUND_DELAY = 60;
const EXIT_WINDOW = 1500;

const moveTo = (session: Session, { x, y }: Point) => session.cdp!.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });

const pointOf = async (session: Session, selector: string) => {
  await session.page.locator(selector).first().scrollIntoViewIfNeeded();
  return centerOf(session, selector);
};

const mark = (session: Session, message: string) => session.page.evaluate((text) => console.timeStamp(text), message);

const press = async (session: Session, key: string) => {
  await keyDown(session.cdp!, key);
  await keyUp(session.cdp!, key);
};

const openWith = (selector: string) => async (session: Session) => {
  await clickAt(session, await pointOf(session, selector));
  await sleep(OPEN_SETTLE_MS);
};

const focusOn = (selector: string) => async (session: Session) => {
  await session.page.locator(selector).first().focus();
};

const click = (selector: string) => async (session: Session) => {
  const { x, y } = await pointOf(session, selector);
  await moveTo(session, { x, y });
  await sleep(HOVER_SETTLE_MS);
  await mark(session, 'trigger');
  await session.cdp!.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
  await session.cdp!.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
};

const key = (name: string) => async (session: Session) => {
  await mark(session, 'trigger');
  await press(session, name);
};

const hover = (selector: string) => async (session: Session) => {
  const point = await pointOf(session, selector);
  await mark(session, 'trigger');
  await moveTo(session, point);
};

const drag = (selector: string) => async (session: Session) => {
  const box = await session.page.locator(selector).first().boundingBox();
  if (!box) throw new Error(`${selector} is not visible`);
  const start = { x: box.x + box.width * 0.2, y: box.y + box.height / 2 };
  await moveTo(session, start);
  await sleep(HOVER_SETTLE_MS);
  await mark(session, 'trigger');
  await session.cdp!.send('Input.dispatchMouseEvent', { type: 'mousePressed', ...start, button: 'left', buttons: 1, clickCount: 1 });
  for (let step = 1; step <= 20; step += 1) {
    await session.cdp!.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: start.x + step * 6, y: start.y, button: 'left', buttons: 1 });
    await sleep(16);
  }
  await session.cdp!.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: start.x + 120, y: start.y, button: 'left', clickCount: 1 });
};

const switchTheme = async (session: Session) => {
  await mark(session, 'trigger');
  await session.page.evaluate(() => {
    document.documentElement.classList.toggle('dark');
    document.documentElement.classList.toggle('light');
  });
};

const CASES: MotionCase[] = [
  { id: 'popover-open', scenario: 'popover', count: 1, variants: BOTH, trigger: click('[data-open]'), window: 900 },
  { id: 'popover-close', scenario: 'popover', count: 1, variants: BOTH, prepare: openWith('[data-open]'), trigger: key('Escape'), window: 700 },
  { id: 'menu-open', scenario: 'menu', count: 1, variants: BOTH, trigger: click('[data-open]'), window: 900 },
  { id: 'menu-close', scenario: 'menu', count: 1, variants: BOTH, prepare: openWith('[data-open]'), trigger: key('Escape'), window: 700 },
  { id: 'select-open', scenario: 'select', count: 1, variants: VEGA, trigger: click('[role=combobox]'), window: 900 },
  { id: 'select-close', scenario: 'select', count: 1, variants: VEGA, prepare: openWith('[role=combobox]'), trigger: key('Escape'), window: 700 },
  { id: 'tooltip-show', scenario: 'tooltip', count: 1, variants: BOTH, trigger: hover('[data-trigger]'), window: 1500 },
  { id: 'dialog-open', scenario: 'dialog', count: 1, variants: BOTH, trigger: click('[data-open]'), window: 900 },
  { id: 'dialog-close', scenario: 'dialog', count: 1, variants: BOTH, prepare: openWith('[data-open]'), trigger: key('Escape'), window: 700 },
  { id: 'drawer-open', scenario: 'drawer', count: 1, variants: BOTH, trigger: click('[data-open]'), window: 900 },
  { id: 'drawer-close', scenario: 'drawer', count: 1, variants: BOTH, prepare: openWith('[data-open]'), trigger: key('Escape'), window: 700 },
  { id: 'sheet-open', scenario: 'sheet', count: 1, variants: BOTH, trigger: click('[data-open]'), window: 1000 },
  { id: 'sheet-close', scenario: 'sheet', count: 1, variants: BOTH, prepare: openWith('[data-open]'), trigger: key('Escape'), window: 800 },
  { id: 'accordion-expand', scenario: 'accordion', count: 1, variants: BOTH, trigger: click('[aria-expanded], summary'), window: 900 },
  { id: 'collapsible-expand', scenario: 'collapsible', count: 1, variants: BOTH, trigger: click('[aria-expanded], summary'), window: 900 },
  { id: 'tree-collapse', scenario: 'tree', count: 100, variants: BOTH, trigger: click('[role=treeitem] span[aria-hidden=true], summary'), window: 900 },
  {
    id: 'tree-expand',
    scenario: 'tree',
    count: 100,
    variants: BOTH,
    prepare: openWith('[role=treeitem] span[aria-hidden=true], summary'),
    trigger: click('[role=treeitem] span[aria-hidden=true], summary'),
    window: 900,
  },
  { id: 'tabs-switch', scenario: 'tabs', count: 1, variants: BOTH, trigger: click('[role=tab] >> nth=1'), window: 900 },
  { id: 'segmentedControl-switch', scenario: 'segmentedControl', count: 1, variants: BOTH, trigger: click('label:has(input[value=Month])'), window: 900 },
  { id: 'switch-toggle', scenario: 'switch', count: 1, variants: BOTH, trigger: click('input[type=checkbox]'), window: 700 },
  { id: 'checkbox-toggle', scenario: 'checkbox', count: 1, variants: BOTH, trigger: click('input[type=checkbox]'), window: 700 },
  { id: 'radio-change', scenario: 'radio', count: 3, variants: BOTH, trigger: click('input[type=radio] >> nth=1'), window: 700 },
  { id: 'slider-drag', scenario: 'slider', count: 1, variants: BOTH, trigger: drag('input[type=range]'), window: 900 },
  { id: 'progress-change', scenario: 'progressValue', count: 1, variants: BOTH, trigger: click('[data-next]'), window: 900 },
  { id: 'toast-add', scenario: 'toast', count: 1, variants: BOTH, trigger: click('[data-add]'), window: 1000 },
  { id: 'skeleton-idle', scenario: 'skeleton', count: 10, variants: BOTH, window: IDLE_WINDOW },
  { id: 'spinner-idle', scenario: 'spinner', count: 10, variants: BOTH, window: IDLE_WINDOW },
  { id: 'pinField-idle', scenario: 'pinField', count: 1, variants: BOTH, prepare: focusOn('input'), window: IDLE_WINDOW },
  { id: 'theme-form-200', scenario: 'form', count: 200, variants: BOTH, trigger: switchTheme, window: 900 },
];

const EXITS: ExitCase[] = [
  { id: 'exit-dialog', scenario: 'dialog', variants: BOTH, trigger: '[data-open]' },
  { id: 'exit-drawer', scenario: 'drawer', variants: BOTH, trigger: '[data-open]' },
  { id: 'exit-sheet', scenario: 'sheet', variants: BOTH, trigger: '[data-open]' },
  { id: 'exit-popover', scenario: 'popover', variants: BOTH, trigger: '[data-open]' },
  { id: 'exit-menu', scenario: 'menu', variants: BOTH, trigger: '[data-open]' },
  { id: 'exit-select', scenario: 'select', variants: VEGA, trigger: '[role=combobox]' },
];

const throttle = (session: Session, cpu: number) => session.cdp!.send('Emulation.setCPUThrottlingRate', { rate: cpu });

const measureMotion = async (url: string, testCase: MotionCase, variant: Variant, cpu: number) => {
  const session = await openScenario(url, { name: testCase.scenario, variant, count: testCase.count });
  try {
    if (!(await perf<boolean>(session, 'exists'))) return null;
    await moveTo(session, PARKED);
    await testCase.prepare?.(session);
    await perf(session, 'idle', 400);
    await throttle(session, cpu);
    const events = await recordTrace(session.cdp!, async () => {
      if (testCase.trigger) await testCase.trigger(session);
      else await mark(session, 'trigger');
      await sleep(testCase.window * (cpu > 1 ? 2 : 1));
      await mark(session, 'end');
    });
    const analysis = analyzeMotion(events, { idle: !testCase.trigger });
    if (!analysis) throw new Error('trace has no main thread or marks');
    return analysis;
  } finally {
    await close(session);
  }
};

const measureExit = async (url: string, testCase: ExitCase, variant: Variant, cpu: number) => {
  const session = await openScenario(url, { name: testCase.scenario, variant, count: 1 });
  try {
    if (!(await perf<boolean>(session, 'exists'))) return null;
    await moveTo(session, PARKED);
    await openWith(testCase.trigger)(session);
    await session.page.locator(testCase.trigger).first().evaluate((trigger) => {
      const surface = document.querySelector('dialog[open], :popover-open');
      const area = surface ? surface.getBoundingClientRect() : null;
      const corners = [[8, 8], [innerWidth - 56, 8], [8, innerHeight - 32], [innerWidth - 56, innerHeight - 32]];
      const free = corners.find(([left, top]) => !area || left + 48 < area.left || left > area.right || top + 24 < area.top || top > area.bottom) ?? corners[0];
      const background = document.createElement('button');
      background.id = 'exit-background';
      background.textContent = 'Back';
      background.style.cssText = `position:fixed;left:${free[0]}px;top:${free[1]}px;width:48px;height:24px`;
      document.body.append(background);
      const probe = { startedAt: NaN, focusAt: NaN, backgroundAt: NaN, stayed: false };
      Object.assign(window, { exitProbe: probe });
      addEventListener('keydown', (event) => {
        probe.startedAt = event.timeStamp;
        probe.stayed = document.activeElement === trigger;
      }, { capture: true, once: true });
      trigger.addEventListener('focus', (event) => {
        probe.focusAt = event.timeStamp;
      }, { once: true });
      background.addEventListener('click', (event) => {
        probe.backgroundAt = event.timeStamp;
      }, { once: true });
    });
    const background = await centerOf(session, '#exit-background');
    await throttle(session, cpu);
    await press(session, 'Escape');
    await sleep(BACKGROUND_DELAY);
    await clickAt(session, background);
    await sleep(EXIT_WINDOW * (cpu > 1 ? 2 : 1));
    await throttle(session, 1);
    const outcome = await session.page.evaluate(() => {
      const { startedAt, focusAt, backgroundAt, stayed } = (window as unknown as { exitProbe: { startedAt: number, focusAt: number, backgroundAt: number, stayed: boolean } }).exitProbe;
      let focus: number | null = null;
      if (Number.isFinite(focusAt)) focus = focusAt - startedAt;
      else if (stayed) focus = 0;
      return { focus, background: Number.isFinite(backgroundAt), backgroundAfter: Number.isFinite(backgroundAt) ? backgroundAt - startedAt : null };
    });
    return outcome;
  } finally {
    await close(session);
  }
};

type Motion = NonNullable<Awaited<ReturnType<typeof measureMotion>>>
type Exit = NonNullable<Awaited<ReturnType<typeof measureExit>>>

const middle = (values: Array<number | null>) => round(median(values.map((value) => value ?? NaN)));

const summarizeMotion = (runs: Motion[], window: number) => {
  const runMs = middle(runs.map((run) => run.runMs));
  const perSecond = (value: number | null) => (value === null || !runMs ? null : round((value * 1000) / runMs));
  const style = middle(runs.map((run) => run.busy.style));
  const layout = middle(runs.map((run) => run.busy.layout));
  const paint = middle(runs.map((run) => run.busy.paint));
  return {
    startDelay: middle(runs.map((run) => run.startDelay)),
    startBusy: middle(runs.map((run) => run.startBusy)),
    runMs,
    busy: middle(runs.map((run) => run.busy.total)),
    script: middle(runs.map((run) => run.busy.script)),
    style,
    layout,
    paint,
    other: middle(runs.map((run) => run.busy.other)),
    renderingPerSecond: window === IDLE_WINDOW ? perSecond((style ?? 0) + (layout ?? 0) + (paint ?? 0)) : null,
    busyPerSecond: window === IDLE_WINDOW ? perSecond(middle(runs.map((run) => run.busy.total))) : null,
    mainFrames: middle(runs.map((run) => run.mainFrames)),
    expectedFrames: middle(runs.map((run) => run.expectedFrames)),
    droppedFrames: middle(runs.map((run) => run.droppedFrames)),
    animations: middle(runs.map((run) => run.animations)),
    properties: [...new Set(runs.flatMap((run) => run.properties))],
    notComposited: [...new Set(runs.flatMap((run) => run.notComposited))],
  };
};

const summarizeExit = (runs: Exit[]) => ({
  focus: middle(runs.map((run) => run.focus)),
  background: runs.every((run) => run.background),
  backgroundAfter: middle(runs.map((run) => run.backgroundAfter)),
});

const motionLine = (cpu: number, id: string, variant: Variant, summary: ReturnType<typeof summarizeMotion>) => {
  const head = `${cpu}x ${id} ${variant}`.padEnd(40);
  const frames = `main frames ${summary.mainFrames}/${summary.expectedFrames} dropped ${summary.droppedFrames}`;
  const split = `js ${summary.script} style ${summary.style} layout ${summary.layout} paint ${summary.paint} other ${summary.other}`;
  const animated = `props=${summary.properties.join(',') || '-'} notComposited=${summary.notComposited.join(',') || '-'}`;
  if (summary.renderingPerSecond !== null) return `${head} idle rendering=${summary.renderingPerSecond}ms/s busy=${summary.busyPerSecond}ms/s (${split}) ${frames} ${animated}`;
  return `${head} start=${summary.startDelay}ms startBusy=${summary.startBusy} run=${summary.runMs}ms busy=${summary.busy} (${split}) ${frames} ${animated}`;
};

const args = readArgs();
if ((args.engine ?? 'chromium') !== 'chromium') throw new Error('motion needs Chromium tracing');
const cpus = listOf(args.cpu, ['1', '20']).map(Number);
const runs = Number(args.runs ?? 3);
const only = args.only ? listOf(args.only, []) : null;
const picked = (id: string) => !only || only.some((name) => id.includes(name));

const repeat = async <Result,>(cpu: number, label: string, measure: () => Promise<Result | null>) => {
  const done: Result[] = [];
  const runCount = cpu > 1 ? runs : 1;
  for (let attempt = 0; attempt < runCount; attempt += 1) {
    try {
      const result = await measure();
      if (result === null) {
        console.log(`${label}: scenario missing`);
        return done;
      }
      done.push(result);
    } catch (error) {
      console.error(`${label}: ${String(error).split('\n')[0].slice(0, 200)}`);
    }
  }
  return done;
};

const dir = await buildApp({ outDir: path.join(ROOT, 'dist/motion') });
const server = await serve(dir);
const results = { motion: [] as object[], exit: [] as object[] };

for (const testCase of CASES.filter((item) => picked(item.id))) {
  const records = await withLock('motion', async () => {
    const found = [];
    for (const cpu of cpus) {
      for (const variant of testCase.variants) {
        const done = await repeat(cpu, `${cpu}x ${testCase.id} ${variant}`, () => measureMotion(server.url, testCase, variant, cpu));
        if (done.length === 0) continue;
        const summary = summarizeMotion(done, testCase.window);
        console.log(motionLine(cpu, testCase.id, variant, summary));
        found.push({ id: testCase.id, scenario: testCase.scenario, count: testCase.count, variant, cpu, summary, runs: done });
      }
    }
    return found;
  });
  results.motion.push(...records);
}

for (const testCase of EXITS.filter((item) => picked(item.id))) {
  const records = await withLock('motion', async () => {
    const found = [];
    for (const cpu of cpus) {
      for (const variant of testCase.variants) {
        const done = await repeat(cpu, `${cpu}x ${testCase.id} ${variant}`, () => measureExit(server.url, testCase, variant, cpu));
        if (done.length === 0) continue;
        const summary = summarizeExit(done);
        console.log(`${`${cpu}x ${testCase.id} ${variant}`.padEnd(40)} focus back=${summary.focus}ms background click=${summary.background} (${summary.backgroundAfter}ms after close)`);
        found.push({ id: testCase.id, scenario: testCase.scenario, variant, cpu, summary, runs: done });
      }
    }
    return found;
  });
  results.exit.push(...records);
}

server.close();
console.log(writeResult('motion', results));
