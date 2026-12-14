type ObserverKind = 'mutation' | 'resize'

const observing = { mutation: new Set<object>(), resize: new Set<object>() }

const track = (kind: ObserverKind, prototype: { observe: (...args: never[]) => void, disconnect: () => void }) => {
  const { observe, disconnect } = prototype

  prototype.observe = function (this: object, ...args: never[]) {
    observing[kind].add(this)
    return observe.apply(this, args)
  }
  prototype.disconnect = function (this: object) {
    observing[kind].delete(this)
    return disconnect.apply(this)
  }
}

track('mutation', MutationObserver.prototype)
track('resize', ResizeObserver.prototype)

const globalListeners = new Map<EventTarget, Set<string>>([[document, new Set()], [window, new Set()]])

const captures = (options?: boolean | EventListenerOptions) => typeof options === 'boolean' ? options : Boolean(options?.capture)

const keys = new WeakMap<EventListenerOrEventListenerObject, Map<string, string>>()
let nextId = 0

const idOf = (type: string, listener: EventListenerOrEventListenerObject | null, capture: boolean) => {
  if (!listener) return null
  let byType = keys.get(listener)
  if (!byType) {
    byType = new Map()
    keys.set(listener, byType)
  }
  const slot = `${type}:${capture}`
  let id = byType.get(slot)
  if (!id) {
    nextId += 1
    id = `${slot}:${nextId}`
    byType.set(slot, id)
  }
  return id
}

const { addEventListener, removeEventListener } = EventTarget.prototype

EventTarget.prototype.addEventListener = function (this: EventTarget, type, listener, options) {
  const set = globalListeners.get(this)
  if (set) {
    const id = idOf(type, listener, captures(options))
    if (id) {
      set.add(id)
      const signal = typeof options === 'object' ? options.signal : undefined
      signal?.addEventListener('abort', () => set.delete(id), { once: true })
    }
  }
  return addEventListener.call(this, type, listener, options)
}

EventTarget.prototype.removeEventListener = function (this: EventTarget, type, listener, options) {
  const set = globalListeners.get(this)
  if (set) {
    const id = idOf(type, listener, captures(options))
    if (id) set.delete(id)
  }
  return removeEventListener.call(this, type, listener, options)
}

const typesOf = (ids: Set<string>) => {
  const counts: Record<string, number> = {}
  for (const id of ids) {
    const type = id.split(':')[0]
    counts[type] = (counts[type] ?? 0) + 1
  }
  return counts
}

export const census = () => ({
  mutationObservers: observing.mutation.size,
  resizeObservers: observing.resize.size,
  documentListeners: globalListeners.get(document)!.size,
  windowListeners: globalListeners.get(window)!.size,
  documentListenerTypes: typesOf(globalListeners.get(document)!),
  runningAnimations: document.getAnimations().filter((animation) => animation.playState === 'running').length,
  elements: document.getElementsByTagName('*').length,
})
