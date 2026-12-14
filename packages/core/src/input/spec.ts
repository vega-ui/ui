import type { Source } from '../dom/context'

export type ModName = 'shift' | 'ctrl' | 'alt' | 'meta' | 'mod'

export interface Mod {
  readonly mod: ModName
}

export interface InputSpec<Carried = unknown> {
  readonly type: string
  readonly name: string
  readonly mods: ReadonlySet<ModName>
  readonly sources?: () => readonly Source[]
  readonly __carries?: Carried
}

export interface Command<Name extends string = string, Carried = unknown> extends InputSpec<Carried> {
  readonly type: 'command'
  readonly name: Name
}

export interface Point {
  readonly x: number
  readonly y: number
}

export interface Rect {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

export interface ScrollBox {
  readonly top: number
  readonly left: number
  readonly width: number
  readonly height: number
  readonly clientWidth: number
  readonly clientHeight: number
  readonly offsetWidth?: number
  readonly offsetHeight?: number
}

export interface TextState {
  readonly value: string
  readonly selection: readonly [start: number, end: number]
}

export interface TextEdit {
  readonly type: string
  readonly data: string
}

export interface Metrics {
  readonly rect?: Rect
  readonly scroll?: ScrollBox
  readonly styles?: Readonly<Record<string, string>>
}

export interface Viewport {
  readonly width: number
  readonly height: number
  readonly keyboardInset: number
}

export interface Measured<Key = unknown> {
  readonly name: string
  readonly parts: Readonly<Record<string, Metrics>>
  readonly items: readonly (readonly [Key, Metrics])[]
  readonly viewport?: Viewport
}

export interface Payload<Key = unknown> {
  readonly char?: string
  readonly key?: Key
  readonly part?: string
  readonly inside?: boolean
  readonly content?: boolean
  readonly keys?: readonly Key[]
  readonly value?: string
  readonly files?: readonly File[]
  readonly values?: readonly string[]
  readonly fileTypes?: readonly string[]
  readonly point?: Point
  readonly to?: unknown
  readonly backdrop?: boolean
  readonly measured?: Measured<Key>
  readonly pointerType?: string
  readonly time?: number
  readonly primary?: boolean
  readonly text?: boolean
  readonly textEntry?: boolean
  readonly disabled?: boolean
  readonly scroller?: ScrollBox
  readonly delta?: Point
  readonly field?: TextState
  readonly edit?: TextEdit
  readonly changed?: readonly string[]
}

export interface Input<Key = unknown> extends InputSpec, Payload<Key> {
  is<Name extends string, Carried>(spec: Command<Name, Carried>): this is Input<Key> & Carried & { readonly name: Name }
  is(spec: InputSpec): boolean
}

export const NONE: ReadonlySet<ModName> = new Set()
const SHIFT_ONLY: ReadonlySet<ModName> = new Set(['shift'])

const sameMods = (first: ReadonlySet<ModName>, second: ReadonlySet<ModName>) => first.size === second.size && [...first].every((mod) => second.has(mod))

export const defineInput = (type: string, name: string, mods: ReadonlySet<ModName> = NONE): InputSpec => ({ type, name, mods })

export const PRINTABLE = 'printable'

const isShifted = (name: string) => [...name].length === 1 && name !== ' ' && name.toLowerCase() === name.toUpperCase()

const withoutShift = (mods: ReadonlySet<ModName>): ReadonlySet<ModName> => (mods.has('shift') ? new Set([...mods].filter((mod) => mod !== 'shift')) : mods)

const matches = (input: Input<unknown>, target: InputSpec) => {
  if (target.type !== input.type) return false

  if (target.name === PRINTABLE) {
    return input.char !== undefined && [...input.char].length === 1 && (input.mods.size === 0 || sameMods(input.mods, SHIFT_ONLY))
  }

  if (target.name !== input.name) return false
  if (!isShifted(target.name)) return sameMods(target.mods, input.mods)

  return sameMods(withoutShift(target.mods), withoutShift(input.mods))
}

export const createInput = <Key = unknown, Carried = unknown>(base: InputSpec<Carried>, payload: Payload<Key> & NoInfer<Carried> = {} as Payload<Key> & NoInfer<Carried>): Input<Key> => {
  const input: Input<Key> = {
    type: base.type,
    name: base.name,
    mods: base.mods,
    char: payload.char,
    key: payload.key,
    part: payload.part,
    inside: payload.inside,
    content: payload.content,
    keys: payload.keys,
    value: payload.value,
    files: payload.files,
    values: payload.values,
    fileTypes: payload.fileTypes,
    point: payload.point,
    to: payload.to,
    backdrop: payload.backdrop,
    measured: payload.measured,
    pointerType: payload.pointerType,
    time: payload.time,
    primary: payload.primary,
    text: payload.text,
    textEntry: payload.textEntry,
    disabled: payload.disabled,
    scroller: payload.scroller,
    delta: payload.delta,
    field: payload.field,
    edit: payload.edit,
    changed: payload.changed,
    is: ((target: InputSpec) => matches(input, target)) as Input<Key>['is'],
  }

  return input
}

export const payloadOf = <Key>({ char, key, part, inside, content, keys, value, files, values, fileTypes, point, to, backdrop, measured, pointerType, time, primary, text, textEntry, disabled, scroller, delta, field, edit, changed }: Payload<Key>): Payload<Key> => ({ char, key, part, inside, content, keys, value, files, values, fileTypes, point, to, backdrop, measured, pointerType, time, primary, text, textEntry, disabled, scroller, delta, field, edit, changed })

export const mod: Record<ModName, Mod> = {
  shift: { mod: 'shift' },
  ctrl: { mod: 'ctrl' },
  alt: { mod: 'alt' },
  meta: { mod: 'meta' },
  mod: { mod: 'mod' },
}

export const focus = {
  enter: defineInput('focus', 'enter'),
  move: defineInput('focus', 'move'),
  leave: defineInput('focus', 'leave'),
}

export const measure = {
  done: defineInput('measure', 'done'),
}

export const lifecycle = {
  connect: defineInput('lifecycle', 'connect'),
  options: defineInput('lifecycle', 'options'),
}

export const timer = (name: string) => defineInput('timer', name)

export function command<const Name extends string>(name: Name): Command<Name>
export function command<Carried>(): <const Name extends string>(name: Name) => Command<Name, Carried>
export function command(name?: string) {
  const named = (commandName: string): Command => ({ type: 'command', name: commandName, mods: NONE })
  if (name === undefined) return named

  return named(name)
}
