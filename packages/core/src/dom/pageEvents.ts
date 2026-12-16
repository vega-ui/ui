type Listener = (event: Event) => void

const shared = new WeakMap<EventTarget, Map<string, Set<Listener>>>()

const listenersOf = (target: EventTarget, type: string, capture: boolean) => {
  const key = capture ? `${type} capture` : type
  const byType = shared.get(target) ?? new Map<string, Set<Listener>>()
  shared.set(target, byType)
  const known = byType.get(key)
  if (known) return known

  const listeners = new Set<Listener>()
  byType.set(key, listeners)
  target.addEventListener(type, (event) => {
    for (const listener of [...listeners]) listener(event)
  }, { capture })

  return listeners
}

export const listenToPage = (target: EventTarget, type: string, listener: Listener, signal: AbortSignal, capture = false) => {
  if (signal.aborted) return

  const listeners = listenersOf(target, type, capture)
  listeners.add(listener)
  signal.addEventListener('abort', () => listeners.delete(listener), { once: true })
}
