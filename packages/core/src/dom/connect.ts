import { collection } from '../collection'
import { createInput, focus, Input, InputSpec, timer } from '../input/spec'
import { ALL, Changed, changedKeys, Part, sameSelection, ValidationAttributes } from '../output'
import { AnyShape, KeyOf, ObservedValues } from '../state'
import { Action, Answer, FocusActionOptions, targets } from '../step'
import { Dispatched, WidgetInstance } from '../widget'
import { isVerifying } from '../widget/verify'
import { consumed, Context, DomEvent, receivers } from './context'
import { heardFrom } from './sources'

export interface Bound<Key> {
  readonly element: Element
  readonly key: Key | undefined
  readonly output: Part<unknown, Key>
  readonly data?: unknown
}

export interface Elements<Key> {
  rootOf(node: Node): Element | undefined
  bound(): Iterable<Bound<Key>>
  boundOf(element: Element): Bound<Key> | undefined
  part(name: string, key?: Key): Element | null
  item(key: Key): Element | null
  keyOf(element: Element): Key | undefined
  partOf(element: Element): string | undefined
  roots(): Iterable<Element>
  watchRoots(listener: () => void): () => void
}

export interface Connection<Key = unknown> {
  readonly events: readonly DomEvent[]
  handle(type: DomEvent, event: Event): boolean
  listen(element: Element): () => void
  send(input: Input<Key>): Dispatched<Key>
  observe(): void
  paint(element?: Element): void
  apply(actions: readonly Action<Key>[]): void
  flush(): void
  disconnect(): void
}

export interface ConnectionEnvironment {
  readonly onError?: (error: unknown, action?: Action) => void
}

interface Waiting<Key> {
  readonly action: Action<Key>
  readonly wasKnown: boolean
}

interface Painted {
  readonly selected: readonly unknown[]
  readonly values: Readonly<Record<string, unknown>>
}

type ChannelName = 'props' | 'live'

const CHANNELS: readonly ChannelName[] = ['props', 'live']

const MISMATCH: ValidationAttributes = { pattern: '\\d', value: '-' }

const nativeMessageOf = (attributes: ValidationAttributes) => {
  const input = document.createElement('input')
  Object.assign(input, attributes)

  return input.validationMessage
}

const validationMessageOf = (attributes: ValidationAttributes | undefined) => {
  if (!attributes) return ''

  return nativeMessageOf(attributes) || nativeMessageOf(MISMATCH)
}

const writeProperty = (element: Element, name: string, value: unknown) => {
  if (name === 'invalidAs' && 'setCustomValidity' in element) {
    ;(element as HTMLInputElement).setCustomValidity(validationMessageOf(value as ValidationAttributes | undefined))
    return
  }

  Reflect.set(element, name, value)
}

const setAttribute = (element: Element, name: string, value: string) => {
  if (element.getAttribute(name) !== value) element.setAttribute(name, value)
}

const writeLive = (element: Element, name: string, value: unknown) => {
  const { style } = element as HTMLElement

  if (name.startsWith('--')) {
    if (value === undefined) style.removeProperty(name)
    else style.setProperty(name, String(value))
    return
  }

  if (name.startsWith('aria-') && typeof value === 'boolean') {
    setAttribute(element, name, String(value))
    return
  }

  if (value === undefined || value === false) element.removeAttribute(name)
  else setAttribute(element, name, value === true ? '' : String(value))
}

const WRITERS: Record<ChannelName, (element: Element, name: string, value: unknown) => void> = { props: writeProperty, live: writeLive }

const DISCONNECTED = 'disconnected'

const INTERACTIVE = 'a[href], button, input, select, textarea, [contenteditable]:not([contenteditable="false"]), [tabindex]'

export const connect = <WidgetShape extends AnyShape>(instance: WidgetInstance<WidgetShape>, elements: Elements<KeyOf<WidgetShape>>, environment: ConnectionEnvironment = {}): Connection<KeyOf<WidgetShape>> => {
  type Key = KeyOf<WidgetShape>

  const heard = heardFrom(instance.listens)
  const deferred: (() => Input<Key> | undefined)[] = []
  const timers = new Map<string, { handle: ReturnType<typeof setTimeout> | undefined; startedAt: number; remaining: number }>()
  const stopTimer = (name: string) => {
    clearTimeout(timers.get(name)?.handle)
    timers.delete(name)
  }
  const startTimer = (name: string, ms: number) => {
    stopTimer(name)
    const handle = setTimeout(() => {
      timers.delete(name)
      send(createInput(timer(name)))
    }, ms)
    timers.set(name, { handle, startedAt: performance.now(), remaining: ms })
  }
  const pauseTimer = (name: string) => {
    const running = timers.get(name)
    if (!running || running.handle === undefined) return

    clearTimeout(running.handle)
    timers.set(name, { handle: undefined, startedAt: running.startedAt, remaining: Math.max(0, running.remaining - (performance.now() - running.startedAt)) })
  }
  const resumeTimer = (name: string) => {
    const paused = timers.get(name)
    if (!paused || paused.handle !== undefined) return

    startTimer(name, paused.remaining)
  }
  const pending: Waiting<Key>[] = []
  const controller = new AbortController()
  const seen = new WeakSet<Event>()
  const locals = new Map<object, unknown>()
  const leaves: (() => void)[] = []
  let focusing: Element | null = null
  let focusOrigin: HTMLElement | null = null
  let listensToPage = false

  const declares = (spec: InputSpec) => instance.listens.some((declared) => declared.type === spec.type && declared.name === spec.name)

  const painted = new WeakMap<Element, Partial<Record<ChannelName, Painted>>>()
  let paintedState: unknown

  const rootAt = (target: EventTarget | null) => (target instanceof Node ? elements.rootOf(target) : undefined)

  const isOwn = (target: EventTarget | null) => rootAt(target) !== undefined

  const find = <Found>(target: EventTarget | null, lookup: (element: Element) => Found | undefined): Found | undefined => {
    const root = rootAt(target)

    for (let element = target instanceof Element ? target : null; element && element !== root; element = element.parentElement) {
      const found = lookup(element)
      if (found !== undefined) return found
    }

    return undefined
  }

  const keyAt = (target: EventTarget | null) => find(target, elements.keyOf)
  const partAt = (target: EventTarget | null) => {
    const found = find(target, elements.partOf)
    if (found !== undefined) return found

    const root = rootAt(target)
    return root ? elements.partOf(root) : undefined
  }

  const locate = (target: EventTarget | null) => {
    const key = keyAt(target)
    const item = key === undefined ? null : elements.item(key)
    const control = find(target, (element) => {
      if (element === item) return null
      return element.matches(INTERACTIVE) ? element : undefined
    })

    return { key, item, inside: control instanceof Element }
  }

  const focusElement = (element: HTMLElement, options?: FocusActionOptions) => {
    focusing = element
    element.focus(options)
    focusing = null
  }

  const restoreFocus = () => {
    if (focusOrigin?.isConnected) focusElement(focusOrigin)
    focusOrigin = null
  }

  const observed = (focused = instance.state.focused): ObservedValues => {
    const values: Record<string, unknown> = { focused }

    for (const name in instance.observed) {
      const declared = instance.observed[name]
      if ('read' in declared) {
        values[name] = declared.read(instance.state.options as never)
        continue
      }

      const element = elements.part(declared.part)
      if ('attribute' in declared) {
        values[name] = element?.getAttribute(declared.attribute) ?? declared.fallback
        continue
      }

      values[name] = element ? element.matches(declared.selector) : declared.fallback
    }

    return values
  }

  const run = (action: Action<Key>, waits: boolean) => (action.run as (action: Action<Key>, context: Context<Key>, waits: boolean) => boolean)(action, context, waits)

  const attempt = (action: Action<Key>) => {
    try {
      return run(action, true)
    } catch (error) {
      environment.onError?.(error, action)
      return false
    }
  }

  const known = (action: Action<Key>) => targets(action) && collection.has(instance.state.collection, action.key)

  const stale = ({ action, wasKnown }: Waiting<Key>) => wasKnown && !known(action)

  const retry = (waiting: readonly Waiting<Key>[]) => {
    for (const entry of waiting) {
      if (stale(entry)) continue
      if (attempt(entry.action)) pending.push(entry)
    }
  }

  const apply = (actions: readonly Action<Key>[]) => {
    if (actions.some((action) => action.type === 'focus')) {
      const kept = pending.filter(({ action }) => action.type !== 'focus')
      pending.splice(0, pending.length, ...kept)
    }

    retry(actions.map((action) => ({ action, wasKnown: known(action) })))
    if (pending.length > 0) queueMicrotask(flush)
  }

  const paintBound = ({ element, key, output, data }: Bound<Key>) => {
    for (const channel of CHANNELS) {
      const definition = output[channel]
      if (!definition) continue

      const previous = painted.get(element)?.[channel]
      try {
        const selected = definition.select(instance.state, key as Key, data)
        if (previous && sameSelection(previous.selected, selected)) continue

        const values: Readonly<Record<string, unknown>> = definition.render(selected)
        for (const name in values) {
          if (previous && Object.is(previous.values[name], values[name])) continue
          WRITERS[channel](element, name, values[name])
        }
        const dropped = previous ? Object.keys(previous.values).filter((name) => !(name in values)) : []
        for (const name of dropped) WRITERS[channel](element, name, undefined)

        painted.set(element, { ...painted.get(element), [channel]: { selected, values } })
      } catch (error) {
        environment.onError?.(error)
      }
    }
  }

  const verifyUnpainted = ({ element, key, output, data }: Bound<Key>) => {
    for (const channel of CHANNELS) {
      const previous = painted.get(element)?.[channel]
      const definition = output[channel]
      if (!previous || !definition) continue

      if (!sameSelection(previous.selected, definition.select(instance.state, key as Key, data))) throw new Error(`The ${channel} output for "${String(key)}" changed without a notification: the part's watch misses what it selects`)
    }
  }

  const unchanged = ({ element, key, output }: Bound<Key>, before: unknown, changes: Map<Part<unknown, Key>, Changed<Key>>) => {
    if (before === undefined || key === undefined || !output.watch || !painted.has(element)) return false

    let changed = changes.get(output)
    if (!changed) changes.set(output, (changed = changedKeys(output, before, instance.state)))

    return changed !== ALL && !changed.has(key)
  }

  const paint = (element?: Element) => {
    if (!element) {
      const before = paintedState
      const changes = new Map<Part<unknown, Key>, Changed<Key>>()
      paintedState = instance.state

      for (const bound of elements.bound()) {
        if (!unchanged(bound, before, changes)) paintBound(bound)
        else if (isVerifying()) verifyUnpainted(bound)
      }
      return
    }

    const bound = elements.boundOf(element)
    if (!bound) return

    painted.delete(element)
    paintBound(bound)
  }

  const defer = (task: () => Input<Key> | undefined) => {
    if (deferred.length === 0) queueMicrotask(runDeferred)
    deferred.push(task)
  }

  const runDeferred = () => {
    if (deferred.length === 0) return

    const inputs = deferred.splice(0).flatMap((task) => task() ?? [])
    for (const input of inputs) send(input)
  }

  const flush = () => {
    paint()
    retry(pending.splice(0))
    runDeferred()
  }

  const send = (input: Input<Key>, focused?: boolean): Dispatched<Key> => {
    if (controller.signal.aborted) return { answer: 'pass', actions: [] }

    const before = instance.state
    const result = instance.dispatch(input, observed(focused))
    if (instance.state !== before) paint()
    apply(result.actions)

    return result
  }

  const dispatch = (event: Event, input: Input<Key>, focused?: boolean): Answer | 'pass' => {
    seen.add(event)
    const { answer } = send(input, focused)
    if (answer !== 'pass') consumed.add(event)

    return answer
  }

  const accepts = (event: Event) => !consumed.has(event) && !seen.has(event) && isOwn(event.target) && !event.defaultPrevented

  const local = <Value>(create: (context: Context<Key>) => Value): Value => {
    if (!locals.has(create)) locals.set(create, create(context))

    return locals.get(create) as Value
  }

  const context: Context<Key> = {
    instance,
    elements,
    signal: controller.signal,
    seen,
    timers: { start: startTimer, stop: stopTimer, pause: pauseTimer, resume: resumeTimer },
    send,
    dispatch,
    accepts,
    declares,
    rootAt,
    isOwn,
    keyAt,
    partAt,
    locate,
    focus: focusElement,
    restoreFocus,
    paint,
    defer,
    runDeferred,
    local,
    onLeave: (callback) => void leaves.push(callback),
  }

  const focusin = (event: FocusEvent) => {
    if (!accepts(event)) return false
    if (event.target === focusing) {
      instance.observe(observed(true))
      return false
    }

    const key = keyAt(event.target)
    const part = partAt(event.target)
    if (isOwn(event.relatedTarget)) {
      dispatch(event, createInput(focus.move, { key, part }), true)
      return false
    }

    focusOrigin = event.relatedTarget instanceof HTMLElement ? event.relatedTarget : null
    dispatch(event, createInput(focus.enter, { key, part }), true)
    return false
  }

  const focusout = (event: FocusEvent) => {
    if (seen.has(event) || !isOwn(event.target) || isOwn(event.relatedTarget)) return false

    pending.length = 0
    for (const leave of leaves) leave()

    seen.add(event)
    send(createInput(focus.leave), false)
    return false
  }

  const handle = (type: DomEvent, event: Event) => {
    if (type === 'focusin') return focusin(event as FocusEvent)
    if (type === 'focusout') return focusout(event as FocusEvent)

    return heard.handlers.get(type)?.handle?.(event, context as Context) ?? false
  }

  const listen = (element: Element) => {
    const stops = heard.events.map((type) => {
      const listener = (event: Event) => {
        if (handle(type, event)) event.preventDefault()
      }
      const passive = heard.handlers.get(type)?.passive?.(context as Context) ?? false
      element.addEventListener(type, listener, { passive, signal: controller.signal })
      return () => element.removeEventListener(type, listener)
    })

    return () => {
      for (const stop of stops) stop()
    }
  }

  const listenToPage = () => {
    if (listensToPage || [...elements.roots()].length === 0) return
    listensToPage = true

    for (const source of heard.pages) source.page?.(context as Context)
  }

  const disconnect = () => {
    if (receivers.get(elements) === receive) receivers.delete(elements)
    controller.abort(DISCONNECTED)
    for (const running of timers.values()) clearTimeout(running.handle)
    timers.clear()
    pending.length = 0
    deferred.length = 0
    unwatchRoots()
    attributeChanges?.disconnect()
    unwatchAttributes()
  }

  const observe = () => instance.observe(observed())

  const watchedAttributes = Object.values(instance.observed).flatMap((declared) => ('attribute' in declared ? [declared.attribute] : []))
  const attributeChanges = watchedAttributes.length === 0 || typeof MutationObserver === 'undefined' ? null : new MutationObserver(observe)
  const watchAttributes = () => {
    if (!attributeChanges) return

    attributeChanges.disconnect()
    for (const root of elements.roots()) attributeChanges.observe(root, { attributes: true, subtree: true, attributeFilter: watchedAttributes })
    observe()
  }
  watchAttributes()
  const unwatchAttributes = elements.watchRoots(watchAttributes)

  const receive = (input: Input) => void send(input as Input<Key>)
  receivers.set(elements, receive)

  for (const [name, ms] of instance.state.timers) startTimer(name, ms)
  listenToPage()
  const unwatchRoots = elements.watchRoots(listenToPage)

  return { events: heard.events, handle, listen, send: (input) => send(input), observe, paint, apply, flush, disconnect }
}
