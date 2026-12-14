import path from 'node:path';
import { buildApp, centerOf, clickAt, close, keyDown, keyUp, listOf, median, openScenario, perf, readArgs, recorder, ROOT, round, serve, sleep, withLock, writeResult, type Engine, type Session } from './browser.mts';

type Variant = 'vega' | 'native'

interface Point { x: number, y: number }

interface Sent {
  inputs: number
  pending: Promise<unknown>[]
  event: string | null
  point?: Point
}

interface Snapshot {
  position: number | null
  last: number | null
  value: string
  label: string
  opened: number
  scroll: number
}

interface Outcome {
  session: Session
  variant: Variant
  before: Snapshot
  after: Snapshot
  sent: Sent
}

interface Case {
  id: string
  scenario: string
  count: number
  variants: Variant[]
  setup?: (session: Session, variant: Variant) => Promise<void>
  drive: (session: Session) => Promise<Sent>
  check?: (outcome: Outcome) => Promise<boolean | null> | boolean | null
}

interface EventSummary {
  count: number
  processing98: number | null
  paint98: number | null
  delayFirstQuarter: number | null
  delayLastQuarter: number | null
  delayMax: number | null
}

interface Recording {
  span: number
  events: Record<string, EventSummary>
  frames: number
  expectedFrames: number
  droppedFrames: number
  frame98: number | null
  commits: number
  renders: number
}

const HOLD_HZ = 30;
const HOLD_PRESSES = 91;
const TYPE_INTERVAL = 50;
const BURST_INTERVAL = 10;
const POINTER_MOVES = 240;
const POINTER_INTERVAL = 8;
const WHEEL_TICKS = 60;
const WHEEL_INTERVAL = 16;
const THEME_SWITCHES = 4;
const SETTLE_MS = 800;
const QUIET_GAP = 25;
const BOTH: Variant[] = ['vega', 'native'];
const VEGA: Variant[] = ['vega'];
const SENTENCE = 'the quick brown fox jumps over the lazy dog';

const stream = async (count: number, interval: number, send: (index: number) => Promise<unknown>) => {
  const pending: Promise<unknown>[] = [];
  const startedAt = Date.now();
  for (let index = 0; index < count; index += 1) {
    const wait = startedAt + index * interval - Date.now();
    if (wait > 0) await sleep(wait);
    pending.push(send(index));
  }
  return pending;
};

const press = (session: Session, key: string) => {
  if (!session.cdp) return session.page.keyboard.press(key);
  return Promise.all([keyDown(session.cdp, key), keyUp(session.cdp, key)]);
};

const moveTo = (session: Session, { x, y }: Point) => {
  if (!session.cdp) return session.page.mouse.move(x, y);
  return session.cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
};

const wheelAt = (session: Session, { x, y }: Point, horizontal = false) => {
  if (!session.cdp) return session.page.mouse.wheel(horizontal ? 40 : 0, horizontal ? 0 : 40);
  return session.cdp.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: horizontal ? 40 : 0, deltaY: horizontal ? 0 : 40 });
};

const pointOf = async (session: Session, selector: string) => {
  await session.page.locator(selector).first().scrollIntoViewIfNeeded();
  return centerOf(session, selector);
};

const focusOn = (selector: string) => async (session: Session) => {
  await session.page.locator(selector).first().focus();
};

const openWith = (selector: string) => async (session: Session) => {
  await clickAt(session, await pointOf(session, selector));
  await sleep(SETTLE_MS);
};

const typeInto = (selector: string, text: string) => async (session: Session) => {
  await session.page.locator(selector).first().focus();
  await session.page.keyboard.type(text);
};

const hold = (key: string) => async (session: Session): Promise<Sent> => {
  const presses = HOLD_PRESSES;
  const pending = await stream(presses, 1000 / HOLD_HZ, (index) => {
    if (!session.cdp) return session.page.keyboard.down(key);
    return keyDown(session.cdp, key, index > 0);
  });
  pending.push(session.cdp ? keyUp(session.cdp, key) : session.page.keyboard.up(key));
  return { inputs: presses, pending, event: 'keydown' };
};

const typeKeys = (keys: string[], interval: number) => async (session: Session): Promise<Sent> => ({
  inputs: keys.length,
  pending: await stream(keys.length, interval, (index) => press(session, keys[index])),
  event: 'keydown',
});

const clickOn = (selector: string) => async (session: Session): Promise<Sent> => ({
  inputs: 1,
  pending: [clickAt(session, await pointOf(session, selector))],
  event: 'click',
});

const openThenEscape = (selector: string) => async (session: Session): Promise<Sent> => {
  await clickAt(session, await pointOf(session, selector));
  await session.page.waitForSelector('dialog[open]');
  await sleep(SETTLE_MS);
  return { inputs: 2, pending: [press(session, 'Escape')], event: 'click' };
};

const switchTheme = async (session: Session): Promise<Sent> => {
  for (let index = 0; index < THEME_SWITCHES; index += 1) {
    await session.page.evaluate(() => {
      document.documentElement.classList.toggle('dark');
      document.documentElement.classList.toggle('light');
    });
    await sleep(400);
  }
  return { inputs: THEME_SWITCHES, pending: [], event: null };
};

const sweep = (selector: string) => async (session: Session): Promise<Sent> => {
  const box = await session.page.locator(selector).first().boundingBox();
  if (!box) throw new Error(`${selector} is not visible`);
  const pointAt = (index: number) => ({
    x: box.x + box.width * (0.2 + 0.6 * ((index % 10) / 9)),
    y: box.y + box.height * (0.05 + 0.9 * ((index % 48) / 47)),
  });
  const pending = await stream(POINTER_MOVES, POINTER_INTERVAL, (index) => moveTo(session, pointAt(index)));
  return { inputs: POINTER_MOVES, pending, event: 'pointermove', point: pointAt(POINTER_MOVES - 1) };
};

const scrollOver = (selector: string, horizontal = false) => async (session: Session): Promise<Sent> => {
  const point = await pointOf(session, selector);
  await moveTo(session, point);
  const pending = await stream(WHEEL_TICKS, WHEEL_INTERVAL, () => wheelAt(session, point, horizontal));
  return { inputs: WHEEL_TICKS, pending, event: 'wheel' };
};

const snapshot = (session: Session) => session.page.evaluate((): Snapshot => {
  const COMPOSITES = '[role=listbox],[role=menu],[role=tree],[role=grid],[role=tablist],[role=radiogroup],[role=toolbar],form';
  const FOCUSABLE = 'button,input,select,textarea,a[href],[tabindex]';
  const focused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const descendant = focused?.getAttribute('aria-activedescendant');
  const active = descendant ? document.getElementById(descendant) : focused;
  const openSelects = CSS.supports('selector(:open)') ? document.querySelectorAll('select:open').length : 0;
  let scroll = Math.round(window.scrollY);
  for (const element of document.querySelectorAll('*')) scroll += element.scrollTop;

  const placeOf = (element: Element | null) => {
    if (!element) return { position: null, last: null };
    const valueNow = element.getAttribute('aria-valuenow');
    const valueMax = element.getAttribute('aria-valuemax');
    if (element instanceof HTMLSelectElement) return { position: element.selectedIndex, last: element.options.length - 1 };
    const last = valueMax === null ? Infinity : Number(valueMax);
    if (valueNow !== null) return { position: Number(valueNow), last };
    if (element instanceof HTMLInputElement && element.getAttribute('role') === 'spinbutton') return { position: Number(element.value || 0), last };
    if (element instanceof HTMLInputElement && element.type === 'radio') {
      const peers = [...document.getElementsByName(element.name)];
      return { position: peers.indexOf(element), last: peers.length - 1 };
    }
    if (element instanceof HTMLInputElement && (element.type === 'range' || element.type === 'number')) {
      const fallbackMax = element.type === 'range' ? 100 : Infinity;
      return { position: Number(element.value || 0), last: element.max === '' ? fallbackMax : Number(element.max) };
    }
    const role = element.getAttribute('role');
    if (role === 'gridcell') {
      const row = element.closest('[role=row]');
      const rows = [...(element.closest('[role=grid]')?.querySelectorAll('[role=row]') ?? [])];
      return { position: row ? rows.indexOf(row) : null, last: rows.length - 1 };
    }
    const container = element.closest(COMPOSITES);
    if (!container) return { position: null, last: null };
    const peers = [...container.querySelectorAll(role ? `[role="${role}"]` : FOCUSABLE)].filter((peer) => peer.checkVisibility());
    return { position: peers.indexOf(element), last: peers.length - 1 };
  };

  return {
    ...placeOf(active),
    value: focused instanceof HTMLInputElement || focused instanceof HTMLTextAreaElement ? focused.value : '',
    label: active ? (active.getAttribute('aria-label') ?? active.textContent ?? '').trim().slice(0, 30) : '',
    opened: document.querySelectorAll(':popover-open, dialog[open]').length + openSelects,
    scroll: Math.round(scroll),
  };
});

const quietAt = (session: Session) => session.page.evaluate((gap) => new Promise<number>((resolve) => {
  let previous = NaN;
  const onFrame = (time: number) => {
    if (time - previous < gap) {
      resolve(performance.timeOrigin + previous);
      return;
    }
    previous = time;
    requestAnimationFrame(onFrame);
  };
  requestAnimationFrame(onFrame);
}), QUIET_GAP);

const taskDuration = async (session: Session) => {
  if (!session.cdp) return null;
  const { metrics } = await session.cdp.send('Performance.getMetrics');
  const task = metrics.find((metric) => metric.name === 'TaskDuration');
  return task ? task.value * 1000 : null;
};

const stateOf = (session: Session, selector: string) => session.page.locator(selector).first().evaluate((element) => {
  const input = element instanceof HTMLInputElement ? element : element.querySelector('input');
  if (input) return input.checked;
  return ['aria-selected', 'aria-checked', 'aria-pressed'].some((name) => element.getAttribute(name) === 'true');
});

const digitsOf = (value: string) => value.replace(/\D/g, '');

const forward = ({ before, after, sent }: Outcome) => {
  if (before.position === null || before.last === null) return null;
  return after.position === Math.min(before.position + sent.inputs, before.last);
};

const wrapping = ({ before, after, sent }: Outcome) => {
  if (before.position === null || before.last === null) return null;
  return after.position === (before.position + sent.inputs) % (before.last + 1);
};

const valueIs = (expected: string) => ({ after }: Outcome) => after.value === expected;

const opensOne = ({ before, after }: Outcome) => after.opened === before.opened + 1;

const scrolled = ({ before, after }: Outcome) => after.scroll !== before.scroll;

const turnsOn = (selector: string) => async ({ session }: Outcome) => stateOf(session, selector);

const closesToTrigger = (selector: string) => ({ session, after }: Outcome) => {
  if (after.opened > 0) return false;
  return session.page.locator(selector).first().evaluate((trigger) => document.activeElement === trigger);
};

const hoveredIsActive = ({ session, sent }: Outcome) => session.page.evaluate(({ x, y }) => {
  const item = document.elementFromPoint(x, y)?.closest('[role=menuitem]');
  return Boolean(item) && item === document.activeElement;
}, sent.point!);

const typing = (id: string, scenario: string, count: number, variants: Variant[], selector: string, keys: string[], check: Case['check']): Case[] => [
  { id: `type-${id}`, scenario, count, variants, setup: focusOn(selector), drive: typeKeys(keys, TYPE_INTERVAL), check },
  { id: `burst-${id}`, scenario, count, variants, setup: focusOn(selector), drive: typeKeys(keys, BURST_INTERVAL), check },
];

const CASES: Case[] = [
  { id: 'hold-listbox-1000', scenario: 'listbox', count: 1000, variants: BOTH, setup: focusOn('[role=listbox], select'), drive: hold('ArrowDown'), check: forward },
  { id: 'hold-listbox-10000', scenario: 'listbox', count: 10000, variants: BOTH, setup: focusOn('[role=listbox], select'), drive: hold('ArrowDown'), check: forward },
  {
    id: 'hold-selectOptions-1000',
    scenario: 'selectOptions',
    count: 1000,
    variants: BOTH,
    setup: (session, variant) => (variant === 'vega' ? openWith('[role=combobox]')(session) : focusOn('select')(session)),
    drive: hold('ArrowDown'),
    check: (outcome) => (outcome.variant === 'vega' ? forward(outcome) : null),
  },
  { id: 'hold-grid-500', scenario: 'grid', count: 500, variants: VEGA, setup: focusOn('[role=gridcell][tabindex="0"]'), drive: hold('ArrowDown'), check: forward },
  { id: 'hold-tree-1000', scenario: 'tree', count: 1000, variants: VEGA, setup: focusOn('[role=treeitem][tabindex="0"]'), drive: hold('ArrowDown'), check: forward },
  { id: 'hold-calendar', scenario: 'calendar', count: 1, variants: VEGA, setup: focusOn('[role=gridcell][tabindex="0"]'), drive: hold('ArrowDown') },
  { id: 'hold-dayPicker', scenario: 'dayPicker', count: 1, variants: VEGA, setup: focusOn('[role=gridcell][tabindex="0"]'), drive: hold('ArrowDown') },
  { id: 'hold-wheelPicker', scenario: 'wheelPicker', count: 1, variants: VEGA, setup: focusOn('[role=spinbutton]'), drive: hold('ArrowUp'), check: wrapping },
  { id: 'hold-menuItems-50', scenario: 'menuItems', count: 50, variants: VEGA, setup: openWith('[data-open]'), drive: hold('ArrowDown'), check: wrapping },
  { id: 'hold-slider', scenario: 'slider', count: 1, variants: BOTH, setup: focusOn('input[type=range]'), drive: hold('ArrowRight'), check: forward },
  { id: 'hold-numberField', scenario: 'numberField', count: 1, variants: BOTH, setup: focusOn('input'), drive: hold('ArrowUp'), check: forward },
  { id: 'hold-tabs', scenario: 'tabs', count: 1, variants: VEGA, setup: focusOn('[role=tab][aria-selected=true]'), drive: hold('ArrowRight'), check: wrapping },
  { id: 'hold-segmentedControl', scenario: 'segmentedControl', count: 1, variants: BOTH, setup: focusOn('input:checked'), drive: hold('ArrowRight'), check: wrapping },
  { id: 'hold-radio-10', scenario: 'radio', count: 10, variants: BOTH, setup: focusOn('input[type=radio]'), drive: hold('ArrowRight'), check: wrapping },
  { id: 'hold-toolbar', scenario: 'toolbar', count: 1, variants: VEGA, setup: focusOn('[role=toolbar] button'), drive: hold('ArrowRight'), check: wrapping },
  { id: 'hold-toggleGroup', scenario: 'toggleGroup', count: 1, variants: VEGA, setup: focusOn('[role=radio][aria-checked=true]'), drive: hold('ArrowRight'), check: wrapping },
  { id: 'hold-colorArea', scenario: 'colorArea', count: 1, variants: VEGA, setup: focusOn('input'), drive: hold('ArrowRight'), check: forward },
  { id: 'hold-tab-form-200', scenario: 'form', count: 200, variants: BOTH, setup: focusOn('[name=field-0]'), drive: hold('Tab') },
  ...typing('comboboxOptions-1000', 'comboboxOptions', 1000, BOTH, 'input', [...'option 1'], valueIs('option 1')),
  ...typing('comboboxOptions-1000-backspace', 'comboboxOptions', 1000, BOTH, 'input', [...'option 1', ...Array<string>(8).fill('Backspace')], valueIs('')),
  ...typing('textField', 'textField', 1, BOTH, 'input', [...SENTENCE], valueIs(SENTENCE)),
  ...typing('numberField', 'numberField', 1, BOTH, 'input', [...'1234567'], ({ after }) => digitsOf(after.value) === '1234567'),
  ...typing('phoneField', 'phoneField', 1, BOTH, 'input', [...'4155552671'], ({ after }) => digitsOf(after.value).endsWith('4155552671')),
  ...typing('dateField', 'dateField', 1, BOTH, 'input', [...'12252026'], ({ after }) => digitsOf(after.value) === '12252026' || after.value === '2026-12-25'),
  ...typing('pinField', 'pinField', 1, BOTH, 'input', [...'1234'], valueIs('1234')),
  { id: 'click-selectOptions-10000', scenario: 'selectOptions', count: 10000, variants: BOTH, drive: clickOn('[role=combobox], select'), check: opensOne },
  { id: 'click-selectOptions-20', scenario: 'selectOptions', count: 20, variants: BOTH, drive: clickOn('[role=combobox], select'), check: opensOne },
  { id: 'click-menu', scenario: 'menu', count: 1, variants: BOTH, drive: clickOn('[data-open]'), check: opensOne },
  { id: 'click-dialog-open-close', scenario: 'dialog', count: 1, variants: BOTH, drive: openThenEscape('[data-open]'), check: closesToTrigger('[data-open]') },
  { id: 'click-toast', scenario: 'toast', count: 1, variants: BOTH, drive: clickOn('[data-add]'), check: ({ session }) => session.page.evaluate(() => document.body.innerText.includes('Saved 0')) },
  {
    id: 'click-reset-form-200',
    scenario: 'form',
    count: 200,
    variants: BOTH,
    setup: typeInto('[name=field-0]', 'x'),
    drive: clickOn('[data-reset]'),
    check: ({ session }) => session.page.locator('[name=field-0]').evaluate((input) => (input as HTMLInputElement).value === 'Draft'),
  },
  { id: 'theme-form-200', scenario: 'form', count: 200, variants: BOTH, drive: switchTheme },
  { id: 'click-checkbox-1000', scenario: 'checkbox', count: 1000, variants: BOTH, drive: clickOn('input[type=checkbox]'), check: turnsOn('input[type=checkbox]') },
  { id: 'click-switch-1000', scenario: 'switch', count: 1000, variants: BOTH, drive: clickOn('input[type=checkbox]'), check: turnsOn('input[type=checkbox]') },
  { id: 'click-segmentedControl-1000', scenario: 'segmentedControl', count: 1000, variants: BOTH, drive: clickOn('label:has(input[value=Month])'), check: turnsOn('label:has(input[value=Month])') },
  { id: 'click-tabs-1000', scenario: 'tabs', count: 1000, variants: BOTH, drive: clickOn('[role=tab] >> nth=2'), check: turnsOn('[role=tab] >> nth=2') },
  { id: 'pointer-menuItems-50', scenario: 'menuItems', count: 50, variants: VEGA, setup: openWith('[data-open]'), drive: sweep('[role=menu]'), check: hoveredIsActive },
  { id: 'pointer-grid-500', scenario: 'grid', count: 500, variants: BOTH, drive: sweep('[data-scroller]') },
  { id: 'wheel-calendar', scenario: 'calendar', count: 1, variants: VEGA, drive: scrollOver('[role=grid]') },
  { id: 'swipe-calendar', scenario: 'calendar', count: 1, variants: VEGA, drive: scrollOver('[role=grid]', true) },
  { id: 'wheel-wheelPicker', scenario: 'wheelPicker', count: 1, variants: VEGA, drive: scrollOver('[role=spinbutton]'), check: scrolled },
  { id: 'wheel-dayPicker', scenario: 'dayPicker', count: 1, variants: VEGA, drive: scrollOver('[role=grid]') },
  { id: 'wheel-table-1000', scenario: 'table', count: 1000, variants: BOTH, drive: scrollOver('[data-scroller]'), check: scrolled },
];

const measure = async (url: string, testCase: Case, variant: Variant, cpu: number, engine: Engine) => {
  const session = await openScenario(url, { name: testCase.scenario, variant, count: testCase.count, engine });
  try {
    if (!(await perf<boolean>(session, 'exists'))) return null;
    await testCase.setup?.(session, variant);
    await perf(session, 'idle', 400);
    const before = await snapshot(session);
    if (session.cdp) {
      await session.cdp.send('Performance.enable');
      await session.cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
    }
    const taskBefore = await taskDuration(session);
    await recorder(session, 'start');
    const sent = await testCase.drive(session);
    const sentAt = Date.now();
    await Promise.all(sent.pending);
    const drain = (await quietAt(session)) - sentAt;
    await perf(session, 'idle', 500);
    const recording = await recorder<Recording>(session, 'stop');
    const taskAfter = await taskDuration(session);
    const after = await snapshot(session);
    const correct = testCase.check ? await testCase.check({ session, variant, before, after, sent }) : null;
    const main = sent.event ? recording.events[sent.event] : undefined;
    const taskMs = taskBefore === null || taskAfter === null ? null : round(taskAfter - taskBefore);
    return {
      event: sent.event,
      inputs: sent.inputs,
      handled: main?.count ?? 0,
      processing98: main?.processing98 ?? null,
      paint98: main?.paint98 ?? null,
      delayFirstQuarter: main?.delayFirstQuarter ?? null,
      delayLastQuarter: main?.delayLastQuarter ?? null,
      delayMax: main?.delayMax ?? null,
      droppedFrames: recording.droppedFrames,
      expectedFrames: recording.expectedFrames,
      frame98: recording.frame98,
      commits: recording.commits,
      renders: recording.renders,
      drain: round(drain),
      taskMs,
      taskPerInput: taskMs === null ? null : round(taskMs / sent.inputs),
      correct,
      before,
      after,
      events: recording.events,
    };
  } finally {
    await close(session);
  }
};

type Run = NonNullable<Awaited<ReturnType<typeof measure>>>

const NUMERIC = ['handled', 'processing98', 'paint98', 'delayFirstQuarter', 'delayLastQuarter', 'delayMax', 'droppedFrames', 'expectedFrames', 'frame98', 'commits', 'renders', 'drain', 'taskMs', 'taskPerInput'] as const;

const summarize = (runs: Run[]) => {
  const medians = {} as Record<typeof NUMERIC[number], number | null>;
  for (const key of NUMERIC) medians[key] = round(median(runs.map((run) => run[key] ?? NaN)));
  const verdicts = runs.map((run) => run.correct);
  let correct: boolean | null = null;
  if (verdicts.includes(false)) correct = false;
  else if (verdicts.length > 0 && verdicts.every((verdict) => verdict === true)) correct = true;
  return { ...medians, correct };
};

const placeText = (snapshot: Snapshot, event: string | null) => {
  if (event === 'wheel') return `scroll=${snapshot.scroll}`;
  if (snapshot.position !== null) return String(snapshot.position);
  return JSON.stringify(snapshot.value.slice(0, 24));
};

const lineOf = (cpu: number, testCase: Case, variant: Variant, summary: ReturnType<typeof summarize>, last: Run) => {
  const parts = [
    `${cpu}x ${testCase.id} ${variant}`.padEnd(48),
    `${last.event ?? 'frames'} n=${summary.handled}/${last.inputs}`,
    `proc98=${summary.processing98}`,
    `paint98=${summary.paint98}`,
    `delay=${summary.delayFirstQuarter}->${summary.delayLastQuarter}`,
    `drop=${summary.droppedFrames}/${summary.expectedFrames}`,
    `f98=${summary.frame98}`,
    `renders=${summary.renders}`,
    `drain=${summary.drain}`,
    `task=${summary.taskMs}`,
    `${placeText(last.before, last.event)}->${placeText(last.after, last.event)}`,
    `correct=${summary.correct}`,
  ];
  return parts.join(' ');
};

const args = readArgs();
const engine = (args.engine ?? 'chromium') as Engine;
const throttled = engine === 'chromium';
const cpus = throttled ? listOf(args.cpu, ['1', '20']).map(Number) : [1];
const runs = throttled ? Number(args.runs ?? 3) : 1;
const only = args.only ? listOf(args.only, []) : null;
const selected = CASES.filter((testCase) => !only || only.some((name) => testCase.id.includes(name)));

const dir = await buildApp({ outDir: path.join(ROOT, 'dist/interact') });
const server = await serve(dir);
const results = [];

for (const testCase of selected) {
  const caseResults = await withLock('interact', async () => {
    const records = [];
    for (const cpu of cpus) {
      const runCount = cpu > 1 ? runs : 1;
      for (const variant of testCase.variants) {
        const done: Run[] = [];
        let missing = false;
        for (let attempt = 0; attempt < runCount; attempt += 1) {
          try {
            const run = await measure(server.url, testCase, variant, cpu, engine);
            if (!run) {
              missing = true;
              break;
            }
            done.push(run);
          } catch (error) {
            console.error(`${cpu}x ${testCase.id} ${variant}: ${String(error).split('\n')[0].slice(0, 200)}`);
          }
        }
        if (missing) {
          console.log(`${cpu}x ${testCase.id} ${variant}: scenario missing`);
          continue;
        }
        if (done.length === 0) continue;
        const summary = summarize(done);
        console.log(lineOf(cpu, testCase, variant, summary, done[done.length - 1]));
        records.push({ id: testCase.id, scenario: testCase.scenario, count: testCase.count, variant, engine, cpu, summary, runs: done });
      }
    }
    return records;
  });
  results.push(...caseResults);
}

server.close();
console.log(writeResult(engine === 'chromium' ? 'interact' : `interact-${engine}`, results));
