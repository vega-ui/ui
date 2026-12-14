import { renders } from './renders.ts'

const TYPES = ['keydown', 'pointermove', 'pointerdown', 'pointerup', 'wheel', 'beforeinput', 'input', 'click', 'touchstart', 'touchmove', 'reset', 'paste']
const FRAME = 1000 / 60

interface Handled {
  type: string
  sentAt: number
  startedAt: number
  endedAt: number
  paintedAt: number
}

let recording = false
let startedAt = 0
let handled: Handled[] = []
let unpainted: Handled[] = []
let frames: number[] = []
let rendersBefore = { ...renders }
const byEvent = new WeakMap<Event, Handled>()

for (const type of TYPES) {
  window.addEventListener(type, (event) => {
    if (!recording || !event.isTrusted) return
    const record = { type, sentAt: event.timeStamp, startedAt: performance.now(), endedAt: NaN, paintedAt: NaN }
    handled.push(record)
    unpainted.push(record)
    byEvent.set(event, record)
  }, { capture: true, passive: true })
  window.addEventListener(type, (event) => {
    const record = byEvent.get(event)
    if (record) record.endedAt = performance.now()
  }, { passive: true })
}

const onFrame = () => {
  if (!recording) return
  const time = performance.now()
  frames.push(time)
  for (const record of unpainted) record.paintedAt = time
  unpainted = []
  requestAnimationFrame(onFrame)
}

const round = (value: number) => Math.round(value * 10) / 10

const quantile = (values: number[], share: number) => {
  const sorted = values.filter(Number.isFinite).sort((left, right) => left - right)
  if (sorted.length === 0) return null
  return round(sorted[Math.min(sorted.length - 1, Math.floor(share * sorted.length))])
}

const summarize = (records: Handled[]) => {
  const delays = records.map((record) => record.startedAt - record.sentAt)
  const quarter = Math.max(1, Math.floor(records.length / 4))
  return {
    count: records.length,
    processing98: quantile(records.map((record) => record.endedAt - record.startedAt), 0.98),
    paint98: quantile(records.map((record) => record.paintedAt - record.sentAt), 0.98),
    delayFirstQuarter: quantile(delays.slice(0, quarter), 0.5),
    delayLastQuarter: quantile(delays.slice(-quarter), 0.5),
    delayMax: quantile(delays, 1),
  }
}

export const recorder = {
  start() {
    handled = []
    unpainted = []
    frames = []
    rendersBefore = { ...renders }
    startedAt = performance.now()
    recording = true
    requestAnimationFrame(onFrame)
  },
  stop() {
    recording = false
    const span = performance.now() - startedAt
    const gaps = frames.slice(1).map((time, index) => time - frames[index])
    const events: Record<string, ReturnType<typeof summarize>> = {}
    for (const type of new Set(handled.map((record) => record.type))) {
      events[type] = summarize(handled.filter((record) => record.type === type))
    }
    return {
      span: round(span),
      events,
      frames: frames.length,
      expectedFrames: Math.round(span / FRAME),
      droppedFrames: gaps.reduce((sum, gap) => sum + Math.max(0, Math.round(gap / FRAME) - 1), 0),
      frame98: quantile(gaps, 0.98),
      commits: renders.commits - rendersBefore.commits,
      renders: renders.components - rendersBefore.components,
    }
  },
}
