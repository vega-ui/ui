import * as browser from '../input/browser'
import { scroll } from '../input/dom'
import { createInput, Input, measure } from '../input/spec'
import { capitalize } from '../state'
import type { Action } from '../step'
import { consumed, Context, receivers } from './context'
import { registriesOf } from './elements'
import { isTextField, writeValue } from './fields'
import { focusableAt, tabbableBefore } from './focusables'
import { glidesOf, holdModal, pressOf, releaseScroll } from './handlers'
import { isComposing, keyInput } from './keys'
import { readMeasure, scrollOf } from './measure'
import { animateScroll, scrubWithScroll } from './scrolling'
import { hears } from './sources'

type Of<Type extends Action['type']> = Extract<Action, { type: Type }>

const COLLAPSED: Keyframe = { height: '0px', paddingBlockStart: '0px', paddingBlockEnd: '0px' }

const blockSizeOf = (element: Element): Keyframe => {
  const { paddingBlockStart, paddingBlockEnd } = getComputedStyle(element)

  return { height: `${element.getBoundingClientRect().height}px`, paddingBlockStart, paddingBlockEnd }
}

const receiverFrom = (context: Context, start: Element | null, stops: ReadonlySet<Element>) => {
  for (let node = start; node && !stops.has(node); node = node.parentElement) {
    for (const registry of registriesOf(node)) {
      const receiver = registry === context.elements ? undefined : receivers.get(registry)
      if (receiver) return receiver
    }
  }

  return undefined
}

const dispatchOwn = (context: Context, element: Element, event: Event) => {
  context.seen.add(event)
  element.dispatchEvent(event)
}

const createHeights = (context: Context) => {
  const heights = new Map<Element, Animation>()
  context.signal.addEventListener('abort', () => {
    for (const animation of heights.values()) animation.cancel()
    heights.clear()
  })

  return heights
}

const heightsOf = (context: Context) => context.local(createHeights)

const createScrubs = (context: Context) => {
  const scrubs = { paused: new Map<string, Animation>(), scrolled: new Map<string, () => void>() }
  context.signal.addEventListener('abort', () => {
    for (const animation of scrubs.paused.values()) animation.cancel()
    scrubs.paused.clear()
    for (const stop of scrubs.scrolled.values()) stop()
    scrubs.scrolled.clear()
  })

  return scrubs
}

const scrubsOf = (context: Context) => context.local(createScrubs)

const createModal = (context: Context) => {
  context.signal.addEventListener('abort', () => queueMicrotask(releaseScroll))
  return true
}

const createKeyWatch = (context: Context) => (event: KeyboardEvent) => {
  if (consumed.has(event) || context.seen.has(event) || event.defaultPrevented || isComposing(event)) return

  const input = keyInput(event)
  if (!hears(context.instance.listens, input)) return
  if (context.dispatch(event, createInput(input, { char: input.char })) === 'handled') event.preventDefault()
}

const keyWatchOf = (context: Context) => context.local(createKeyWatch)

const awaitAnimations = (context: Context, element: Element | null, answer: { part?: string; key?: unknown }) => {
  const animations = element ? element.getAnimations({ subtree: true }).filter((animation) => animation.effect instanceof KeyframeEffect && animation.effect.target === element) : []

  void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
    if (context.signal.aborted) return

    context.send(createInput(browser.animationEnd, answer))
    const heights = heightsOf(context)
    const height = element ? heights.get(element) : undefined
    if (!element || height?.playState !== 'finished') return

    height.cancel()
    heights.delete(element)
  })

  return undefined
}

export const runFocus = (action: Of<'focus'>, context: Context, waits: boolean) => {
  const element = context.elements.item(action.key)
  if (!element) return waits
  context.focus(element as HTMLElement, action.options)
  return waits && document.activeElement !== element
}

export const runFocusInside = (action: Of<'focusInside'>, context: Context, waits: boolean) => {
  const element = context.elements.item(action.key)
  if (!element) return waits
  const target = focusableAt(element, action.at, document.activeElement)
  if (target) context.focus(target)
  return false
}

export const runRestoreFocus = (_action: Of<'restoreFocus'>, context: Context) => {
  context.restoreFocus()
  return false
}

export const runFocusPart = (action: Of<'focusPart'>, context: Context, waits: boolean) => {
  const element = context.elements.part(action.part)
  if (!element) return waits
  context.focus(element as HTMLElement, action.options)
  return false
}

export const runFocusBefore = (action: Of<'focusBefore'>, context: Context) => {
  const element = context.elements.part(action.part)
  const target = element ? tabbableBefore(element) : undefined
  if (target) context.focus(target)
  return false
}

export const runReveal = (action: Of<'reveal'>, context: Context, waits: boolean) => {
  const element = context.elements.item(action.key)
  if (!element) return waits
  element.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  return false
}

export const runClick = (action: Of<'click'>, context: Context, waits: boolean) => {
  const element = context.elements.item(action.key)
  if (!element) return waits
  ;(element as HTMLElement).click()
  return false
}

export const runClickPart = (action: Of<'clickPart'>, context: Context, waits: boolean) => {
  const element = context.elements.part(action.part, action.key)
  if (!element) return waits && action.key === undefined
  ;(element as HTMLElement).click()
  return false
}

export const runTimer = (action: Of<'timer'>, context: Context) => {
  context.timers.start(action.name, action.ms)
  return false
}

export const runCancelTimer = (action: Of<'cancelTimer'>, context: Context) => {
  context.timers.stop(action.name)
  return false
}

export const runPauseTimer = (action: Of<'pauseTimer'>, context: Context) => {
  context.timers.pause(action.name)
  return false
}

export const runResumeTimer = (action: Of<'resumeTimer'>, context: Context) => {
  context.timers.resume(action.name)
  return false
}

export const runShowPopover = (action: Of<'showPopover'>, context: Context, waits: boolean) => {
  const element = context.elements.part(action.part) as HTMLElement | null
  if (!element) return waits
  if (!element.matches(':popover-open')) element.showPopover()
  return false
}

export const runHidePopover = (action: Of<'hidePopover'>, context: Context, waits: boolean) => {
  const element = context.elements.part(action.part) as HTMLElement | null
  if (!element) return waits
  if (element.matches(':popover-open')) element.hidePopover()
  return false
}

export const runSend = (action: Of<'send'>, context: Context, waits: boolean) => {
  const element = context.elements.part(action.part)
  const found = element ? registriesOf(element).flatMap((registry) => receivers.get(registry) ?? []) : []
  if (found.length === 0) return waits
  for (const receiver of found) receiver(createInput(action.input, action.payload))
  return false
}

export const runSendAt = (action: Of<'sendAt'>, context: Context, waits: boolean) => {
  const element = context.elements.item(action.key)
  if (!element) return waits
  receiverFrom(context, element, new Set(context.elements.roots()))?.(createInput(action.input, action.payload))
  return false
}

export const runSendUp = (action: Of<'sendUp'>, context: Context, waits: boolean) => {
  const element = context.elements.part(action.part)
  if (!element) return waits
  receiverFrom(context, element.parentElement, new Set())?.(createInput(action.input, action.payload))
  return false
}

export const runShowModal = (action: Of<'showModal'>, context: Context, waits: boolean) => {
  const element = context.elements.part(action.part)
  if (!(element instanceof HTMLDialogElement)) return waits
  if (!element.open) element.showModal()
  context.local(createModal)
  holdModal()
  context.send(createInput(browser.toggle, { to: true, part: action.part }))
  return false
}

export const runCloseDialog = (action: Of<'closeDialog'>, context: Context, waits: boolean) => {
  const element = context.elements.part(action.part)
  if (!(element instanceof HTMLDialogElement)) return waits
  element.close(action.returnValue)
  return false
}

export const runRequestClose = (action: Of<'requestClose'>, context: Context, waits: boolean) => {
  const element = context.elements.part(action.part)
  if (!(element instanceof HTMLDialogElement)) return waits
  if (action.light && 'closedBy' in element) return false
  element.dispatchEvent(new Event('cancel', { cancelable: true }))
  context.send(createInput(browser.closeRequested, { part: action.part }))
  return false
}

export const runScrub = (action: Of<'scrub'>, context: Context) => {
  const element = context.elements.part(action.part)
  if (!element) return false

  const { paused } = scrubsOf(context)
  let animation = paused.get(action.part)
  if (!animation) {
    const { keyframes, pseudoElement } = action.scrub
    animation = element.animate(keyframes, { duration: 1000, fill: 'both', pseudoElement })
    animation.pause()
    paused.set(action.part, animation)
  }
  animation.currentTime = action.scrub.progress * 1000
  return false
}

export const runStopScrub = (action: Of<'stopScrub'>, context: Context) => {
  const { paused, scrolled } = scrubsOf(context)
  paused.get(action.part)?.cancel()
  paused.delete(action.part)
  scrolled.get(action.part)?.()
  scrolled.delete(action.part)
  return false
}

export const runScrubWithScroll = (action: Of<'scrubWithScroll'>, context: Context, waits: boolean) => {
  const element = context.elements.part(action.part)
  if (!(element instanceof HTMLElement)) return waits
  const { scrolled } = scrubsOf(context)
  scrolled.get(action.part)?.()
  scrolled.set(action.part, scrubWithScroll(element, action.scrub))
  return false
}

const acceptedEdit = (context: Context, element: Element, inputType: string, value: string) => {
  const data = inputType.startsWith('insert') ? value : null
  const event = new InputEvent('beforeinput', { bubbles: true, cancelable: true, inputType, data })
  dispatchOwn(context, element, event)

  return !event.defaultPrevented
}

export const runSetText = (action: Of<'setText'>, context: Context, waits: boolean) => {
  const element = context.elements.part(action.part)
  if (!isTextField(element)) return waits
  if (element.value !== action.value) {
    if (action.inputType && !acceptedEdit(context, element, action.inputType, action.value)) return false

    writeValue(element, action.value)
    if (action.selection && element.ownerDocument.activeElement === element) element.setSelectionRange(...action.selection)
    dispatchOwn(context, element, new InputEvent('input', { bubbles: true, inputType: action.inputType ?? 'insertReplacementText' }))
    if (action.commit) dispatchOwn(context, element, new Event('change', { bubbles: true }))
  }
  if (action.selection && element.ownerDocument.activeElement === element) element.setSelectionRange(...action.selection)
  return false
}

export const runSetFiles = (action: Of<'setFiles'>, context: Context, waits: boolean) => {
  const element = context.elements.part(action.part)
  if (!(element instanceof HTMLInputElement)) return waits
  const transfer = new DataTransfer()
  for (const file of action.files) transfer.items.add(file)
  element.files = transfer.files
  dispatchOwn(context, element, new Event('input', { bubbles: true }))
  dispatchOwn(context, element, new Event('change', { bubbles: true }))
  return false
}

export const runSelectValues = (action: Of<'selectValues'>, context: Context) => {
  const element = context.elements.part(action.part)
  if (!(element instanceof HTMLSelectElement)) return false
  const values = new Set(action.values)
  for (const option of element.options) {
    const selected = values.has(option.value)
    if (option.selected !== selected) option.selected = selected
  }
  if (action.quiet) return false
  dispatchOwn(context, element, new Event('input', { bubbles: true, composed: true }))
  dispatchOwn(context, element, new Event('change', { bubbles: true }))
  return false
}

export const runCommit = (action: Of<'commit'>, context: Context, waits: boolean) => {
  const element = context.elements.part(action.part)
  if (!element) return waits
  dispatchOwn(context, element, new Event('change', { bubbles: true }))
  return false
}

export const runScrollTo = (action: Of<'scrollTo'>, context: Context, waits: boolean) => {
  const element = context.elements.part(action.part)
  if (!element) return waits
  glidesOf(context).stop(element)
  element.scrollTo(action.to)
  return false
}

export const runAnimateScroll = (action: Of<'animateScroll'>, context: Context, waits: boolean) => {
  const element = context.elements.part(action.part)
  if (!(element instanceof HTMLElement)) return waits
  const glides = glidesOf(context)
  glides.stop(element)
  glides.running.set(element, animateScroll(element, action.to, (finished, moved) => {
    if (finished && moved) {
      glides.landing.add(element)
      return
    }

    glides.running.delete(element)
    if (finished) context.send(createInput(scroll.end, { part: context.partAt(element), scroller: scrollOf(element) }))
  }))
  return false
}

export const runEmit = (action: Of<'emit'>, context: Context) => {
  const callback = (context.instance.state.options as Record<string, unknown>)[`on${capitalize(action.name)}`]
  if (typeof callback === 'function') callback(action.value)
  return false
}

export const runFlushStyles = (action: Of<'flushStyles'>, context: Context) => {
  context.elements.part(action.part)?.getAnimations()
  context.send(createInput(browser.flushed, { part: action.part }))
  return false
}

export const runAnimateHeight = (action: Of<'animateHeight'>, context: Context, waits: boolean) => {
  const element = context.elements.part(action.part, action.key)
  if (!element) return waits && action.key === undefined

  const heights = heightsOf(context)
  for (const [animated, animation] of heights) {
    if (animated.isConnected) continue
    animation.cancel()
    heights.delete(animated)
  }

  const previous = heights.get(element)
  const from = action.open && previous?.playState !== 'running' ? COLLAPSED : blockSizeOf(element)
  context.paint()
  previous?.cancel()
  const to = action.open ? blockSizeOf(element) : COLLAPSED

  const { animationDuration, animationTimingFunction } = getComputedStyle(element)
  heights.set(element, element.animate([from, to], {
    duration: parseFloat(animationDuration) * 1000,
    easing: animationTimingFunction,
    fill: action.open ? 'none' : 'forwards',
  }))
  return false
}

export const runClaimPointer = (_action: Of<'claimPointer'>, context: Context) => {
  const pressed = pressOf(context).current
  if (pressed) pressed.claimed = true
  return false
}

export const runWatchKeys = (_action: Of<'watchKeys'>, context: Context) => {
  document.addEventListener('keydown', keyWatchOf(context), { signal: context.signal })
  return false
}

export const runUnwatchKeys = (_action: Of<'unwatchKeys'>, context: Context) => {
  document.removeEventListener('keydown', keyWatchOf(context))
  return false
}

export const runMeasure = (action: Of<'measure'>, context: Context) => {
  context.defer((): Input => createInput(measure.done, { measured: readMeasure(context.elements, action.request, context.instance.state.collection.order) }))
  return false
}

export const runAwaitAnimations = (action: Of<'awaitAnimations'>, context: Context) => {
  context.defer(() => awaitAnimations(context, context.elements.part(action.part, action.key), { part: action.part, key: action.key }))
  return false
}

export const runAwaitAnimationsAt = (action: Of<'awaitAnimationsAt'>, context: Context) => {
  context.defer(() => awaitAnimations(context, context.elements.item(action.key), { key: action.key }))
  return false
}
