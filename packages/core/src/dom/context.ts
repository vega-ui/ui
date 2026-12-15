import type { Input, InputSpec } from '../input'
import type { AnyShape } from '../state'
import type { Answer, FocusActionOptions } from '../step'
import type { Dispatched, WidgetInstance } from '../widget'
import type { Elements } from './connect'

export type DomEvent = 'keydown' | 'click' | 'contextmenu' | 'pointerdown' | 'pointermove' | 'pointerover' | 'pointerout' | 'touchmove' | 'wheel' | 'scroll' | 'scrollend' | 'focusin' | 'focusout' | 'beforeinput' | 'input' | 'compositionend' | 'change' | 'toggle' | 'load' | 'error' | 'cancel' | 'close' | 'submit' | 'dragenter' | 'dragover' | 'dragleave' | 'drop' | 'paste'

export interface Located<Key> {
  readonly key: Key | undefined
  readonly item: Element | null
  readonly inside: boolean
}

export interface Timers {
  start(name: string, ms: number): void
  stop(name: string): void
  pause(name: string): void
  resume(name: string): void
}

export interface Context<Key = unknown> {
  readonly instance: WidgetInstance<AnyShape>
  readonly elements: Elements<Key>
  readonly signal: AbortSignal
  readonly seen: WeakSet<Event>
  readonly timers: Timers
  send(input: Input<Key>, focused?: boolean): Dispatched<Key>
  dispatch(event: Event, input: Input<Key>, focused?: boolean): Answer | 'pass'
  accepts(event: Event): boolean
  declares(spec: InputSpec): boolean
  rootAt(target: EventTarget | null): Element | undefined
  isOwn(target: EventTarget | null): boolean
  keyAt(target: EventTarget | null): Key | undefined
  partAt(target: EventTarget | null): string | undefined
  locate(target: EventTarget | null): Located<Key>
  focus(element: HTMLElement, options?: FocusActionOptions): void
  restoreFocus(): void
  paint(element?: Element): void
  defer(task: () => Input<Key> | undefined): void
  runDeferred(): void
  local<Value>(create: (context: Context) => Value): Value
  onLeave(callback: () => void): void
}

export interface Source {
  readonly event?: DomEvent
  handle?(event: Event, context: Context): boolean
  passive?(context: Context): boolean
  page?(context: Context): void
}

export const consumed = new WeakSet<Event>()

export const receivers = new WeakMap<Elements<unknown>, (input: Input) => void>()
