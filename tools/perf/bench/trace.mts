import type { CDPSession } from 'playwright';

export interface TraceEvent {
  name: string
  ph: string
  ts: number
  dur?: number
  pid: number
  tid: number
  id2?: { local?: string }
  args?: {
    name?: string
    data?: { type?: string, message?: string, displayName?: string, unsupportedProperties?: string[], compositeFailed?: number }
    frame_reporter?: { state?: string, affects_smoothness?: boolean, frame_sequence?: number }
  }
}

type Kind = 'script' | 'style' | 'layout' | 'paint' | 'other'

export type Busy = Record<Kind | 'total', number>

const CATEGORIES = ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.frame'];

const KINDS: Record<string, Kind> = {
  FunctionCall: 'script',
  EvaluateScript: 'script',
  EventDispatch: 'script',
  TimerFire: 'script',
  FireAnimationFrame: 'script',
  FireIdleCallback: 'script',
  RunMicrotasks: 'script',
  'v8.compile': 'script',
  MinorGC: 'script',
  MajorGC: 'script',
  UpdateLayoutTree: 'style',
  RecalculateStyles: 'style',
  Layout: 'layout',
  PrePaint: 'paint',
  Paint: 'paint',
  Layerize: 'paint',
};

const INPUTS = new Set(['pointerdown', 'mousedown', 'keydown', 'click', 'pointermove', 'mousemove', 'pointerover']);

const FRAME = 1000 / 60;

export const recordTrace = async (cdp: CDPSession, action: () => Promise<void>) => {
  const events: TraceEvent[] = [];
  const collect = ({ value }: { value: object[] }) => {
    events.push(...(value as TraceEvent[]));
  };
  cdp.on('Tracing.dataCollected', collect);
  await cdp.send('Tracing.start', { traceConfig: { includedCategories: CATEGORIES, recordMode: 'recordAsMuchAsPossible' }, transferMode: 'ReportEvents' });
  await action();
  const complete = new Promise((resolve) => cdp.once('Tracing.tracingComplete', resolve));
  await cdp.send('Tracing.end');
  await complete;
  cdp.off('Tracing.dataCollected', collect);
  return events;
};

const threadOf = (event: TraceEvent) => `${event.pid}:${event.tid}`;

const mainThreadOf = (events: TraceEvent[]) => {
  const candidates = new Set(events.filter((event) => event.name === 'thread_name' && event.args?.name === 'CrRendererMain').map(threadOf));
  const sizes = new Map<string, number>();
  for (const event of events) {
    const thread = threadOf(event);
    if (event.ph === 'X' && candidates.has(thread)) sizes.set(thread, (sizes.get(thread) ?? 0) + 1);
  }
  return [...sizes.entries()].sort((left, right) => right[1] - left[1])[0]?.[0] ?? null;
};

const markOf = (events: TraceEvent[], message: string) => events.find((event) => event.name === 'TimeStamp' && event.args?.data?.message === message)?.ts ?? null;

const busyOf = (events: TraceEvent[], from: number, to: number): Busy => {
  const totals = { script: 0, style: 0, layout: 0, paint: 0, other: 0 };
  const inside = events.filter((event) => event.ts >= from && event.ts < to).sort((left, right) => left.ts - right.ts || (right.dur ?? 0) - (left.dur ?? 0));
  const stack: Array<{ end: number, kind: Kind }> = [];
  for (const event of inside) {
    while (stack.length > 0 && stack[stack.length - 1].end <= event.ts) stack.pop();
    const parent = stack.at(-1);
    const kind = KINDS[event.name] ?? parent?.kind ?? 'other';
    const duration = (event.dur ?? 0) / 1000;
    totals[kind] += duration;
    if (parent) totals[parent.kind] -= duration;
    stack.push({ end: event.ts + (event.dur ?? 0), kind });
  }
  const total = totals.script + totals.style + totals.layout + totals.paint + totals.other;
  return { ...totals, total };
};

const droppedOf = (events: TraceEvent[], from: number, to: number) => {
  const frames = new Map<number, boolean>();
  for (const event of events) {
    const reporter = event.args?.frame_reporter;
    if (event.name !== 'PipelineReporter' || event.ph !== 'b' || !reporter?.affects_smoothness) continue;
    if (event.ts < from || event.ts >= to || reporter.frame_sequence === undefined) continue;
    const dropped = reporter.state === 'STATE_DROPPED' || reporter.state === 'STATE_PRESENTED_PARTIAL';
    frames.set(reporter.frame_sequence, (frames.get(reporter.frame_sequence) ?? false) || dropped);
  }
  return [...frames.values()].filter(Boolean).length;
};

export const analyzeMotion = (events: TraceEvent[], { idle = false } = {}) => {
  const main = mainThreadOf(events);
  const triggerAt = markOf(events, 'trigger');
  const endAt = markOf(events, 'end');
  if (!main || triggerAt === null || endAt === null) return null;
  const onMain = events.filter((event) => threadOf(event) === main);
  const work = onMain.filter((event) => event.ph === 'X');
  const input = work.find((event) => event.name === 'EventDispatch' && event.ts >= triggerAt && INPUTS.has(event.args?.data?.type ?? ''));
  const inputAt = idle || !input ? triggerAt : input.ts;
  const animations = events.filter((event) => event.name === 'Animation' && event.ts >= inputAt && event.ts < endAt);
  const begins = animations.filter((event) => event.ph === 'b');
  const firstAnimationAt = begins.length > 0 ? Math.min(...begins.map((event) => event.ts)) : inputAt;
  const firstCommit = work.find((event) => event.name === 'Commit' && event.ts >= firstAnimationAt);
  const firstFrameAt = firstCommit ? firstCommit.ts + (firstCommit.dur ?? 0) : null;
  const ends = animations.filter((event) => event.ph === 'e').map((event) => event.ts);
  const runStart = idle ? triggerAt : firstFrameAt ?? inputAt;
  let runEnd = endAt;
  if (!idle && begins.length === 0) runEnd = runStart;
  if (!idle && begins.length > 0 && ends.length > 0) runEnd = Math.max(runStart, ...ends);
  const runMs = (runEnd - runStart) / 1000;
  const notComposited = new Set<string>();
  for (const event of animations) {
    const data = event.args?.data;
    if (!data?.compositeFailed) continue;
    const properties = data.unsupportedProperties ?? [];
    if (properties.length === 0) notComposited.add(`reason-${data.compositeFailed}`);
    for (const property of properties) notComposited.add(property);
  }
  return {
    startDelay: firstFrameAt === null ? null : (firstFrameAt - inputAt) / 1000,
    startBusy: busyOf(work, inputAt, runStart).total,
    runMs,
    busy: busyOf(work, runStart, runEnd),
    mainFrames: onMain.filter((event) => event.name === 'BeginMainThreadFrame' && event.ts >= runStart && event.ts < runEnd).length,
    expectedFrames: Math.round(runMs / FRAME),
    droppedFrames: droppedOf(events, runStart, runEnd),
    animations: begins.length,
    properties: [...new Set(begins.map((event) => event.args?.data?.displayName || 'unnamed'))],
    notComposited: [...notComposited],
  };
};
