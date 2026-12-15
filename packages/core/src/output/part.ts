export type Attrs = Readonly<Record<string, unknown>>

export interface ValidationAttributes {
  readonly type?: string
  readonly value?: string
  readonly min?: string
  readonly max?: string
  readonly step?: string
  readonly pattern?: string
  readonly required?: boolean
}

export type Properties = Readonly<Record<string, unknown>> & {
  readonly value?: never
  readonly checked?: never
  readonly open?: never
  readonly selected?: never
}

export type LiveValues = Readonly<Record<string, string | number | boolean | undefined>>

export interface Channel<State, Key, Value, Data = unknown> {
  select(state: State, key: Key, data?: Data): readonly unknown[]
  render(selected: readonly unknown[]): Value
}

export type Watch<State, Key> =
  | { readonly kind: 'key'; read(state: State): Key | null | undefined }
  | { readonly kind: 'keys'; read(state: State): Iterable<Key> }
  | { readonly kind: 'shared'; read(state: State): unknown }

export const watch = {
  key: <State, Key>(read: (state: State) => Key | null | undefined): Watch<State, Key> => ({ kind: 'key', read }),
  keys: <State, Key>(read: (state: State) => Iterable<Key>): Watch<State, Key> => ({ kind: 'keys', read }),
  shared: <State>(read: (state: State) => unknown): Watch<State, never> => ({ kind: 'shared', read }),
}

export interface Part<State, Key, Data = unknown> {
  select(state: State, key: Key, data?: Data): readonly unknown[]
  render(selected: readonly unknown[]): Attrs
  readonly props?: Channel<State, Key, Properties, Data>
  readonly live?: Channel<State, Key, LiveValues, Data>
  readonly watch?: readonly Watch<State, Key>[]
}

export const ALL = 'all'

export type Changed<Key> = ReadonlySet<Key> | typeof ALL

const addDifference = <Key>(before: Iterable<Key>, after: Iterable<Key>, changed: Set<Key>) => {
  if (before === after) return

  const previous = new Set(before)
  const next = new Set(after)
  for (const key of previous) {
    if (!next.has(key)) changed.add(key)
  }
  for (const key of next) {
    if (!previous.has(key)) changed.add(key)
  }
}

export const changedKeys = <State, Key>(part: Part<State, Key, never>, before: State, after: State): Changed<Key> => {
  if (!part.watch) return ALL

  const changed = new Set<Key>()
  for (const watched of part.watch) {
    if (watched.kind === 'shared') {
      if (!Object.is(watched.read(before), watched.read(after))) return ALL
      continue
    }
    if (watched.kind === 'keys') {
      addDifference(watched.read(before), watched.read(after), changed)
      continue
    }

    const previous = watched.read(before)
    const next = watched.read(after)
    if (Object.is(previous, next)) continue
    if (previous != null) changed.add(previous)
    if (next != null) changed.add(next)
  }

  return changed
}

export interface Rendered {
  readonly selected: readonly unknown[]
  readonly attrs: Attrs
}

export const sameSelection = (previous: readonly unknown[], next: readonly unknown[]) => previous.length === next.length && previous.every((item, position) => Object.is(item, next[position]))

export const renderPart = <State, Key, Data>(part: Part<State, Key, Data>, state: State, key: Key, previous?: Rendered, data?: Data): Rendered => {
  const selected = part.select(state, key, data)
  if (previous && sameSelection(previous.selected, selected)) return previous

  return { selected, attrs: part.render(selected) }
}
