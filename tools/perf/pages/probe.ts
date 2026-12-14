interface LayoutShift extends PerformanceEntry {
  value: number
  hadRecentInput: boolean
}

interface EventTiming extends PerformanceEntry {
  interactionId: number
}

const probe = {
  commits: 0,
  hydrationMutations: 0,
  fcp: 0,
  lcp: 0,
  cls: 0,
  tasks: [] as { start: number, duration: number }[],
  events: [] as { id: number, name: string, start: number, duration: number }[],
  mutations: [] as { time: number, description: string }[],
}

export type Probe = typeof probe

const observe = (type: string, onEntry: (entry: PerformanceEntry) => void, options = {}) => {
  new PerformanceObserver((list) => list.getEntries().forEach(onEntry)).observe({ type, buffered: true, ...options })
}

const recordEvent = (entry: PerformanceEntry) => {
  const timing = entry as EventTiming
  if (timing.interactionId === 0) return
  probe.events.push({ id: timing.interactionId, name: timing.name, start: timing.startTime, duration: timing.duration })
}

const describe = (record: MutationRecord) => {
  const target = record.target instanceof Element ? record.target.localName : record.target.nodeName
  if (record.type === 'attributes') return `${target}[${record.attributeName}]`
  if (record.type === 'childList') return `${target} children`
  return `${target} text`
}

observe('paint', (entry) => {
  if (entry.name === 'first-contentful-paint') probe.fcp = entry.startTime
})
observe('largest-contentful-paint', (entry) => {
  probe.lcp = entry.startTime
})
observe('layout-shift', (entry) => {
  const shift = entry as LayoutShift
  if (!shift.hadRecentInput) probe.cls += shift.value
})
observe('longtask', (entry) => {
  probe.tasks.push({ start: entry.startTime, duration: entry.duration })
})
observe('event', recordEvent, { durationThreshold: 16 })
observe('first-input', recordEvent)

const recordMutations = (records: MutationRecord[]) => {
  const time = performance.now()
  for (const record of records) probe.mutations.push({ time, description: describe(record) })
}

const mutationObserver = new MutationObserver(recordMutations)

const finishHydration = () => {
  recordMutations(mutationObserver.takeRecords())
  probe.hydrationMutations = probe.mutations.length
  probe.mutations = []
  setTimeout(() => mutationObserver.disconnect(), 1000)
}

document.addEventListener('readystatechange', () => {
  if (document.readyState !== 'interactive') return
  mutationObserver.observe(document.documentElement, { attributes: true, childList: true, characterData: true, subtree: true })
})

Object.assign(window, {
  probe,
  __REACT_DEVTOOLS_GLOBAL_HOOK__: {
    isDisabled: false,
    supportsFiber: true,
    renderers: new Map(),
    inject: () => 1,
    checkDCE: () => {},
    onScheduleFiberRoot: () => {},
    onCommitFiberUnmount: () => {},
    onPostCommitFiberRoot: () => {},
    onCommitFiberRoot: () => {
      probe.commits += 1
      if (probe.commits === 1) finishHydration()
    },
  },
})
