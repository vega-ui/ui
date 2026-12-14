import * as browser from '../input/browser'
import { Orientation, readsCrossAxis, readsDirection, toNav } from '../input/normalize'
import * as pointer from '../input/pointer'
import { clipboard, fileDrag, layout, scroll } from '../input/dom'
import { createInput } from '../input/spec'
import * as text from '../input/text'
import { consumed, Context, Source } from './context'
import { fieldOf, filesOf, isTextField, selectedValuesOf } from './fields'
import { holdsFocusable } from './focusables'
import { isComposing, keyInput } from './keys'
import { pressesText, scrollerBelow, scrollOf } from './measure'
import { hears, spins } from './sources'
import { inDisabledControl, inOpenPopup, isTextEntry, yieldsToNative } from './yield'

const SCROLL_END_FALLBACK = 80

const LISTED = 'input, select, textarea, button, fieldset, output, object'

const MODAL_OPEN = 'data-modal-open'

const IMPLICIT_ORIENTATIONS: Readonly<Record<string, Orientation>> = {
  grid: 'grid',
  treegrid: 'grid',
  tablist: 'horizontal',
  menubar: 'horizontal',
  toolbar: 'horizontal',
  spinbutton: 'horizontal',
}

type ListedControl = Element & { readonly form: HTMLFormElement | null }

interface Pressed {
  readonly id: number
  readonly key: unknown
  readonly pointerType: string
  claimed: boolean
}

interface Press {
  readonly drags: boolean
  readonly current: Pressed | null
  start(event: PointerEvent, key: unknown): void
}

interface Glides {
  readonly running: Map<Element, () => void>
  readonly landing: Set<Element>
  stop(element: Element): void
  land(element: Element): void
}

const unmoved = new WeakSet<Event>()

const trackedDocuments = new WeakSet<Document>()

export const holdModal = () => document.documentElement.setAttribute(MODAL_OPEN, '')

export const releaseScroll = () => {
  if (!document.querySelector(':modal')) document.documentElement.removeAttribute(MODAL_OPEN)
}

const trackPointer = (ownerDocument: Document) => {
  if (trackedDocuments.has(ownerDocument)) return
  trackedDocuments.add(ownerDocument)

  let last = { x: NaN, y: NaN }
  ownerDocument.addEventListener('pointermove', (event) => {
    if (event.clientX === last.x && event.clientY === last.y) unmoved.add(event)
    last = { x: event.clientX, y: event.clientY }
  }, { capture: true, passive: true })
}

const listedControls = (root: Element) => {
  const inside = [...root.querySelectorAll<ListedControl>(LISTED)]
  if (root.matches(LISTED)) return [root as ListedControl, ...inside]

  return inside
}

const isBackdrop = (event: MouseEvent) => {
  const dialog = event.target
  if (!(dialog instanceof HTMLDialogElement)) return false

  const rect = dialog.getBoundingClientRect()
  return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom
}

const carriesFiles = (event: DragEvent) => event.dataTransfer?.types.includes('Files') ?? false

const dropDetached = (entered: Set<EventTarget>) => {
  for (const target of entered) {
    if (target instanceof Node && !target.isConnected) entered.delete(target)
  }
}

const fileTypesOf = (event: DragEvent) => Array.from(event.dataTransfer?.items ?? []).filter((item) => item.kind === 'file').map((item) => item.type)

const orientationOf = (root: Element): Orientation => {
  const declared = root.getAttribute('aria-orientation') as Orientation | null
  if (declared) return declared

  if (isTextEntry(root)) return 'horizontal'

  return IMPLICIT_ORIENTATIONS[root.getAttribute('role') ?? ''] ?? 'vertical'
}

const partOf = (context: Context, target: EventTarget | null) => (target instanceof Element ? context.elements.partOf(target) : undefined)

const crosses = (context: Context, from: EventTarget | null, to: EventTarget | null) => context.partAt(from) !== context.partAt(to) || !Object.is(context.keyAt(from), context.keyAt(to))

const createPress = (context: Context): Press => {
  const drags = context.declares(pointer.drag)
  const dragsOver = context.declares(pointer.dragOver)
  let current: Pressed | null = null
  let swallowsClick = false

  const onAnyPointerDown = () => {
    swallowsClick = false
  }

  const onClaimedClick = (event: MouseEvent) => {
    if (!swallowsClick) return

    swallowsClick = false
    if (event.detail === 0 || !context.isOwn(event.target)) return

    event.preventDefault()
    event.stopPropagation()
  }

  const end = () => {
    if (current?.claimed) {
      swallowsClick = true
      document.addEventListener('pointerdown', onAnyPointerDown, { capture: true, once: true, signal: context.signal })
      document.addEventListener('click', onClaimedClick, { capture: true, once: true, signal: context.signal })
    }
    current = null
    document.removeEventListener('pointermove', onPointerMove)
    document.removeEventListener('pointerup', onPointerUp)
    document.removeEventListener('pointercancel', onPointerCancel)
  }

  const release = (event: PointerEvent, name: 'release' | 'cancel') => {
    if (!current || event.pointerId !== current.id) return

    const { key, pointerType } = current
    end()
    if (name === 'cancel') {
      context.dispatch(event, createInput(pointer.cancel, { key, pointerType, time: event.timeStamp }))
      return
    }

    context.dispatch(event, createInput(pointer.release, { key, pointerType, point: { x: event.clientX, y: event.clientY }, time: event.timeStamp }))
  }

  const onPointerUp = (event: PointerEvent) => release(event, 'release')
  const onPointerCancel = (event: PointerEvent) => release(event, 'cancel')

  const onPointerMove = (event: PointerEvent) => {
    if (!current || event.pointerId !== current.id) return
    if (event.buttons === 0) return release(event, 'release')
    if (event.defaultPrevented) return
    context.runDeferred()
    const point = { x: event.clientX, y: event.clientY }
    const { pointerType } = current
    if (drags) context.dispatch(event, createInput(pointer.drag, { point, pointerType, time: event.timeStamp }))
    if (!dragsOver) return

    const over = document.elementFromPoint(event.clientX, event.clientY)
    context.dispatch(event, createInput(pointer.dragOver, { key: context.keyAt(over), point, pointerType }))
  }

  context.onLeave(() => {
    if (!current) return

    const key = current.key
    end()
    context.send(createInput(pointer.cancel, { key }))
  })

  return {
    drags,
    get current() {
      return current
    },
    start(event, key) {
      current = { id: event.pointerId, key, pointerType: event.pointerType, claimed: false }
      document.addEventListener('pointermove', onPointerMove, { signal: context.signal })
      document.addEventListener('pointerup', onPointerUp, { signal: context.signal })
      document.addEventListener('pointercancel', onPointerCancel, { signal: context.signal })
    },
  }
}

export const pressOf = (context: Context) => context.local(createPress, () => createPress(context))

const createGlides = (context: Context): Glides => {
  const running = new Map<Element, () => void>()
  const landing = new Set<Element>()

  context.signal.addEventListener('abort', () => {
    for (const stop of running.values()) stop()
    running.clear()
    landing.clear()
  })

  return {
    running,
    landing,
    stop(element) {
      running.get(element)?.()
      running.delete(element)
      landing.delete(element)
    },
    land(element) {
      landing.delete(element)
      running.delete(element)
      context.send(createInput(scroll.end, { part: context.partAt(element), scroller: scrollOf(element) }))
    },
  }
}

export const glidesOf = (context: Context) => context.local(createGlides, () => createGlides(context))

const createScrollEnds = (context: Context) => {
  const ends = new Map<Element, ReturnType<typeof setTimeout>>()
  context.signal.addEventListener('abort', () => {
    for (const handle of ends.values()) clearTimeout(handle)
    ends.clear()
  })

  return ends
}

const createDragEntered = () => new Map<string | undefined, Set<EventTarget>>()

export const keydownSource: Source = {
  event: 'keydown',
  handle(event: KeyboardEvent, context) {
    if (!context.accepts(event) || isComposing(event)) return false

    const root = context.rootAt(event.target)
    const target = event.target instanceof Element ? event.target : null
    if (!root || !target) return false

    const input = keyInput(event)
    if (target !== root && yieldsToNative(target, input)) {
      if (context.declares(text.key)) context.dispatch(event, createInput(text.key, { char: input.char, part: context.partAt(target), field: fieldOf(target) }))
      return false
    }
    const orientation = orientationOf(root)
    if (!hears(context.instance.listens, input, orientation)) return false

    const { key, item, inside } = context.locate(target)
    if (item && inside && inOpenPopup(item, target)) return false

    const content = item !== null && holdsFocusable(item)
    const cross = readsCrossAxis(context.instance.listens)
    const rtl = readsDirection(input, orientation, cross) && root.matches(':dir(rtl)')
    return context.dispatch(event, toNav(createInput(input, { char: input.char, key, inside, content, part: context.partAt(target), field: fieldOf(target) }), { orientation, rtl, cross })) === 'handled'
  },
}

export const clickSource: Source = {
  event: 'click',
  handle(event: MouseEvent, context) {
    if (!context.accepts(event)) return false
    return context.dispatch(event, createInput(pointer.press, { ...context.locate(event.target), part: context.partAt(event.target), backdrop: isBackdrop(event) })) === 'handled'
  },
}

export const contextmenuSource: Source = {
  event: 'contextmenu',
  handle(event: MouseEvent, context) {
    if (!context.accepts(event)) return false
    if (event.target instanceof Element && isTextEntry(event.target)) return false
    return context.dispatch(event, createInput(browser.contextMenu, { key: context.keyAt(event.target), part: context.partAt(event.target), point: { x: event.clientX, y: event.clientY } })) === 'handled'
  },
}

export const pointerdownSource: Source = {
  event: 'pointerdown',
  handle(event: PointerEvent, context) {
    const press = pressOf(context)
    if (!context.accepts(event) || press.current) return false

    const { key, inside } = context.locate(event.target)
    const root = context.rootAt(event.target)
    const scroller = press.drags && root ? scrollerBelow(event.target, root) : undefined
    press.start(event, key)
    context.dispatch(event, createInput(pointer.down, {
      key,
      inside,
      part: context.partAt(event.target),
      point: { x: event.clientX, y: event.clientY },
      backdrop: isBackdrop(event),
      pointerType: event.pointerType,
      time: event.timeStamp,
      primary: event.isPrimary && event.button === 0,
      text: press.drags ? pressesText(event.target) : undefined,
      textEntry: event.target instanceof Element && isTextEntry(event.target),
      disabled: inDisabledControl(event.target),
      scroller: scroller ? scrollOf(scroller) : undefined,
    }))
    return false
  },
}

export const pointermoveSource: Source = {
  event: 'pointermove',
  handle(event: PointerEvent, context) {
    if (pressOf(context).current || event.buttons !== 0 || !context.accepts(event)) return false
    if (unmoved.has(event)) return false
    context.dispatch(event, createInput(pointer.hover, { key: context.keyAt(event.target), point: { x: event.clientX, y: event.clientY } }))
    return false
  },
}

export const pointerTrackingSource: Source = {
  page() {
    trackPointer(document)
  },
}

export const pointeroverSource: Source = {
  event: 'pointerover',
  handle(event: PointerEvent, context) {
    if (!context.accepts(event) || !crosses(context, event.target, event.relatedTarget)) return false
    context.dispatch(event, createInput(pointer.enter, { key: context.keyAt(event.target), part: context.partAt(event.target), pointerType: event.pointerType }))
    return false
  },
}

export const pointeroutSource: Source = {
  event: 'pointerout',
  handle(event: PointerEvent, context) {
    if (!context.accepts(event) || !crosses(context, event.target, event.relatedTarget)) return false
    context.dispatch(event, createInput(pointer.leave, { key: context.keyAt(event.target), part: context.partAt(event.target), to: context.partAt(event.relatedTarget), point: { x: event.clientX, y: event.clientY }, pointerType: event.pointerType }))
    return false
  },
}

export const touchmoveSource: Source = {
  event: 'touchmove',
  handle(event: TouchEvent, context) {
    return event.cancelable && pressOf(context).current?.claimed === true
  },
}

export const wheelSource: Source = {
  event: 'wheel',
  passive(context) {
    return !spins(context.instance.listens)
  },
  handle(event: WheelEvent, context) {
    if (!context.accepts(event)) return false

    const part = context.partAt(event.target)
    if (!spins(context.instance.listens)) {
      context.dispatch(event, createInput(pointer.wheel, { part }))
      return false
    }

    return context.dispatch(event, createInput(pointer.spin, { part, delta: { x: event.deltaX, y: event.deltaY } })) === 'handled'
  },
}

export const scrollSource: Source = {
  event: 'scroll',
  handle(event, context) {
    const target = event.target
    if (!context.accepts(event) || !(target instanceof Element)) return false

    const glides = glidesOf(context)
    if (!('onscrollend' in target) && !glides.running.has(target)) {
      const ends = context.local(createScrollEnds, () => createScrollEnds(context))
      clearTimeout(ends.get(target))
      ends.set(target, setTimeout(() => {
        ends.delete(target)
        context.send(createInput(scroll.end, { part: context.partAt(target), scroller: scrollOf(target) }))
      }, SCROLL_END_FALLBACK))
    }

    context.dispatch(event, createInput(scroll.move, { part: context.partAt(target), scroller: scrollOf(target) }))
    if (glides.landing.has(target) && !('onscrollend' in target)) glides.land(target)
    return false
  },
}

export const scrollendSource: Source = {
  event: 'scrollend',
  handle(event, context) {
    const target = event.target
    if (!context.accepts(event) || !(target instanceof Element)) return false

    const glides = glidesOf(context)
    if (glides.landing.has(target)) {
      glides.land(target)
      return false
    }
    if (glides.running.has(target)) return false

    context.dispatch(event, createInput(scroll.end, { part: context.partAt(target), scroller: scrollOf(target) }))
    return false
  },
}

export const dragenterSource: Source = {
  event: 'dragenter',
  handle(event: DragEvent, context) {
    if (!context.accepts(event) || !carriesFiles(event)) return false

    const dragEntered = context.local(createDragEntered, createDragEntered)
    const part = context.partAt(event.target)
    const entered = dragEntered.get(part) ?? new Set<EventTarget>()
    dropDetached(entered)
    const first = entered.size === 0
    if (event.target) entered.add(event.target)
    dragEntered.set(part, entered)
    if (!first) return false

    return context.dispatch(event, createInput(fileDrag.enter, { part, fileTypes: fileTypesOf(event) })) === 'handled'
  },
}

export const dragoverSource: Source = {
  event: 'dragover',
  handle(event: DragEvent, context) {
    if (!context.accepts(event) || !carriesFiles(event)) return false

    context.seen.add(event)
    const { answer } = context.send(createInput(fileDrag.over, { part: context.partAt(event.target) }))
    if (answer === 'pass' || answer === 'stop') return false

    consumed.add(event)
    if (event.dataTransfer) event.dataTransfer.dropEffect = answer === 'handled' ? 'copy' : 'none'
    return true
  },
}

export const dragleaveSource: Source = {
  event: 'dragleave',
  handle(event: DragEvent, context) {
    if (!context.accepts(event) || !carriesFiles(event)) return false

    const dragEntered = context.local(createDragEntered, createDragEntered)
    const part = context.partAt(event.target)
    const entered = dragEntered.get(part) ?? new Set<EventTarget>()
    if (event.target) entered.delete(event.target)
    dropDetached(entered)
    if (entered.size > 0) return false

    dragEntered.delete(part)
    context.dispatch(event, createInput(fileDrag.leave, { part }))
    return false
  },
}

export const dropSource: Source = {
  event: 'drop',
  handle(event: DragEvent, context) {
    if (!context.accepts(event) || !carriesFiles(event)) return false

    const part = context.partAt(event.target)
    context.local(createDragEntered, createDragEntered).delete(part)
    context.send(createInput(fileDrag.leave, { part }))

    return context.dispatch(event, createInput(fileDrag.drop, { part, files: Array.from(event.dataTransfer?.files ?? []) })) === 'handled'
  },
}

export const pasteSource: Source = {
  event: 'paste',
  handle(event: ClipboardEvent, context) {
    if (!context.accepts(event)) return false

    const files = Array.from(event.clipboardData?.files ?? [])
    if (files.length === 0) return false

    return context.dispatch(event, createInput(clipboard.paste, { part: context.partAt(event.target), files })) === 'handled'
  },
}

export const beforeinputSource: Source = {
  event: 'beforeinput',
  handle(event: InputEvent, context) {
    if (!context.accepts(event) || event.isComposing || event.inputType === 'insertCompositionText') return false

    const field = fieldOf(event.target)
    if (!field) return false

    const data = event.data ?? event.dataTransfer?.getData('text/plain') ?? ''
    return context.dispatch(event, createInput(text.edit, { part: context.partAt(event.target), field, edit: { type: event.inputType, data } })) === 'handled'
  },
}

const changed = (event: Event, context: Context) => {
  const field = fieldOf(event.target)
  context.dispatch(event, createInput(text.change, { value: field?.value, part: context.partAt(event.target), field, files: filesOf(event.target), values: selectedValuesOf(event.target) }))
  return false
}

export const inputSource: Source = {
  event: 'input',
  handle(event: InputEvent, context) {
    if (!context.accepts(event) || event.isComposing) return false

    return changed(event, context)
  },
}

export const compositionendSource: Source = {
  event: 'compositionend',
  handle(event, context) {
    if (!context.accepts(event)) return false

    return changed(event, context)
  },
}

export const changeSource: Source = {
  event: 'change',
  handle(event, context) {
    if (!context.accepts(event)) return false
    context.dispatch(event, createInput(text.commit, { value: fieldOf(event.target)?.value, key: context.keyAt(event.target), part: context.partAt(event.target) }))
    return false
  },
}

export const selectionSource: Source = {
  page(context) {
    let held = false
    let waiting = false
    const changed = () => {
      const field = document.activeElement
      if (!isTextField(field) || !context.isOwn(field)) return
      if (held) {
        waiting = true
        return
      }

      context.send(createInput(text.select, { part: context.partAt(field), field: fieldOf(field) }))
    }
    const hold = () => {
      held = true
    }
    const release = () => {
      held = false
      if (!waiting) return

      waiting = false
      changed()
    }
    document.addEventListener('selectionchange', changed, { capture: true, signal: context.signal })
    document.addEventListener('focusin', changed, { signal: context.signal })
    document.addEventListener('pointerdown', hold, { capture: true, signal: context.signal })
    document.addEventListener('pointerup', release, { capture: true, signal: context.signal })
    document.addEventListener('pointercancel', release, { capture: true, signal: context.signal })
  },
}

export const toggleSource: Source = {
  event: 'toggle',
  handle(event, context) {
    if (!context.accepts(event)) return false
    context.dispatch(event, createInput(browser.toggle, { to: (event as ToggleEvent).newState === 'open', part: partOf(context, event.target) }))
    return false
  },
}

export const loadSource: Source = {
  event: 'load',
  handle(event, context) {
    if (!context.accepts(event)) return false
    context.dispatch(event, createInput(browser.load, { part: context.partAt(event.target) }))
    return false
  },
}

export const loadReplaySource: Source = {
  page(context) {
    const replayed = new WeakSet<Element>()
    const replay = () => {
      for (const root of context.elements.roots()) {
        if (replayed.has(root) || !(root instanceof HTMLImageElement) || !root.complete || !root.currentSrc) continue

        replayed.add(root)
        context.send(createInput(root.naturalWidth > 0 ? browser.load : browser.error, { part: context.partAt(root) }))
      }
    }
    replay()
    context.signal.addEventListener('abort', context.elements.watchRoots(replay))
  },
}

export const errorSource: Source = {
  event: 'error',
  handle(event, context) {
    if (!context.accepts(event)) return false
    context.dispatch(event, createInput(browser.error, { part: context.partAt(event.target) }))
    return false
  },
}

export const cancelSource: Source = {
  event: 'cancel',
  handle(event, context) {
    if (!context.accepts(event)) return false
    return context.dispatch(event, createInput(browser.cancel, { part: partOf(context, event.target) })) === 'handled'
  },
}

export const closeSource: Source = {
  event: 'close',
  handle(event, context) {
    releaseScroll()
    if (!context.accepts(event)) return false
    context.dispatch(event, createInput(browser.close, { part: partOf(context, event.target) }))
    return false
  },
}

export const submitSource: Source = {
  event: 'submit',
  handle(event: SubmitEvent, context) {
    if (!context.accepts(event) || !(event.target instanceof HTMLFormElement)) return false

    const submitter = event.submitter
    const method = submitter instanceof HTMLButtonElement || submitter instanceof HTMLInputElement ? submitter.formMethod || event.target.method : event.target.method
    const value = submitter?.hasAttribute('value') ? (submitter as HTMLButtonElement).value : undefined
    return context.dispatch(event, createInput(browser.submit, { part: context.partAt(event.target), to: method, value })) === 'handled'
  },
}

export const resetSource: Source = {
  page(context) {
    document.addEventListener('reset', (event) => {
      if (event.defaultPrevented || !(event.target instanceof HTMLFormElement)) return

      const form = event.target
      const owns = [...context.elements.roots()].some((root) => listedControls(root).some((control) => control.form === form))
      if (owns) queueMicrotask(() => void context.send(createInput(browser.reset)))
    }, { signal: context.signal })
  },
}

export const revealSource: Source = {
  page(context) {
    document.addEventListener('beforematch', (event) => {
      const revealed = event.target instanceof Element ? context.elements.boundOf(event.target) : undefined
      if (!revealed) return

      context.send(createInput(browser.reveal, { part: context.elements.partOf(revealed.element), key: revealed.key }))
      requestAnimationFrame(() => {
        if (!context.signal.aborted) context.paint(revealed.element)
      })
    }, { capture: true, signal: context.signal })
  },
}

export const activitySource: Source = {
  page(context) {
    const isActive = () => document.visibilityState === 'visible' && document.hasFocus()
    let active = isActive()
    const changed = () => {
      const now = isActive()
      if (now === active) return

      active = now
      context.send(createInput(active ? browser.active : browser.inactive))
    }
    window.addEventListener('focus', changed, { signal: context.signal })
    window.addEventListener('blur', changed, { signal: context.signal })
    document.addEventListener('visibilitychange', changed, { signal: context.signal })
    if (!active) queueMicrotask(() => void context.send(createInput(browser.inactive)))
  },
}

export const viewportSource: Source = {
  page(context) {
    const changed = () => void context.send(createInput(layout.viewport))
    window.addEventListener('resize', changed, { signal: context.signal })
    window.visualViewport?.addEventListener('resize', changed, { signal: context.signal })
    window.visualViewport?.addEventListener('scroll', changed, { signal: context.signal })
  },
}

export const resizeSource: Source = {
  page(context) {
    const resizes = new ResizeObserver((entries) => {
      for (const entry of entries) context.send(createInput(layout.resize, { part: context.elements.partOf(entry.target) }))
    })
    const observe = () => {
      resizes.disconnect()
      for (const root of context.elements.roots()) resizes.observe(root)
    }
    observe()
    const unwatch = context.elements.watchRoots(observe)
    context.signal.addEventListener('abort', () => {
      resizes.disconnect()
      unwatch()
    })
  },
}
