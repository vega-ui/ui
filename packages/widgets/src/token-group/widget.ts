import { act, collection, controlled, createInput, defineWidget, Entry, Field, focus, handled, Input, internal, keep, key, lifecycle, listening, nav, payloadOf, Reader, roving, ROOT, selection, SelectionMode, source, state, Step } from '@vega-ui/core'

export type TokenGroupSelection = 'none' | 'single' | 'multiple'

export type TokenGroupSelected = string | null | readonly string[]

export interface TokenItemData {
  readonly disabled: boolean
}

export type TokenGroupEntry = Entry<string, TokenItemData>

export const REMOVE = 'remove'

const NO_KEYS: readonly string[] = []

const entries = source({
  key: (entry: TokenGroupEntry) => entry.key,
  disabled: (entry) => entry.data.disabled,
})

export const tokenGroupShape = state({
  options: { items: [] as readonly TokenGroupEntry[], selection: 'none' as TokenGroupSelection | undefined, disabled: false },
  owns: { value: controlled(null as TokenGroupSelected) },
  follows: ['items'],
  internal: { active: internal(null as string | null), anchor: internal(null as string | null), focusedIndex: internal(null as number | null) },
  collection: (options) => entries.of(options.items),
  parts: [ROOT, REMOVE],
})

type TokenGroupSnapshot = typeof tokenGroupShape.__snapshot

const valuesOf = (selected: TokenGroupSelected): readonly string[] => {
  if (selected === null) return NO_KEYS
  if (typeof selected === 'string') return [selected]

  return selected
}

const isSelected = (state: TokenGroupSnapshot, token: string) => valuesOf(state.value).includes(token)

const isDisabled = (state: TokenGroupSnapshot, token: string, data?: TokenItemData) => state.options.disabled || (data?.disabled ?? state.collection.disabled.has(token))

const isRemovable = (state: TokenGroupSnapshot, token: string) => state.options.items[state.collection.index.get(token) ?? -1]?.parts?.includes(REMOVE) ?? false

const selectedKeys: Field<TokenGroupSnapshot, readonly string[]> = {
  name: 'value',
  get: (state) => valuesOf(state.value),
  set: (state, keys) => tokenGroupShape.value.set(state, state.options.selection === 'multiple' ? keys : (keys[0] ?? null)),
}

const modeOf: Reader<TokenGroupSnapshot, SelectionMode | undefined> = {
  get: (state) => (state.options.selection === 'none' ? undefined : state.options.selection),
}

const tabStopOf = (state: TokenGroupSnapshot) => {
  if (state.active !== null && collection.isNavigable(state.collection, state.active)) return state.active

  const selected = valuesOf(state.value).find((token) => collection.isNavigable(state.collection, token))
  return selected ?? collection.first(state.collection)
}

const current: Field<TokenGroupSnapshot, string | null> = {
  name: 'active',
  get: tabStopOf,
  set: (state, token) => focusOn(state, token),
}

const tabIndexOf = (state: TokenGroupSnapshot, token: string, data?: TokenItemData) => {
  if (state.options.disabled) return undefined
  if (state.collection.order.length > 0) return tabStopOf(state) === token ? 0 : -1
  if (data === undefined || data.disabled) return -1

  return valuesOf(state.value)[0] === token ? 0 : -1
}

const focusOn = (state: TokenGroupSnapshot, token: string | null) => {
  const index = token === null ? null : state.collection.order.indexOf(token)
  return tokenGroupShape.focusedIndex.set(tokenGroupShape.active.set(state, token), index)
}

const entering = listening<TokenGroupSnapshot>([focus.enter, focus.move], (state, input) => {
  if (!input.is(focus.enter) && !input.is(focus.move)) return undefined
  if (input.key === undefined || !collection.has(state.collection, input.key)) return undefined

  return keep(focusOn(state, input.key))
})

const leaving = listening<TokenGroupSnapshot>([focus.leave], (state, input) => {
  if (!input.is(focus.leave)) return undefined

  return keep(tokenGroupShape.active.set(state, null))
})

const following: Step<TokenGroupSnapshot, string> = (state, input) => {
  if (!input.is(lifecycle.options) || state.active === null || !collection.has(state.collection, state.active)) return undefined

  return keep(focusOn(state, state.active))
}

const losing = listening<TokenGroupSnapshot>([focus.lost], (state, input) => {
  if (!input.is(focus.lost)) return undefined

  const order = state.collection.order
  const index = input.key !== undefined && order.includes(input.key) ? order.indexOf(input.key) : state.focusedIndex
  if (index === null) return keep(focusOn(state, null))

  const remaining = order.filter((token) => token !== input.key && collection.isNavigable(state.collection, token))
  const neighbor = remaining[index] ?? remaining.at(-1)
  if (neighbor === undefined) return keep(focusOn(state, null), [act.focusBefore(ROOT)])

  return keep(focusOn(state, neighbor), [act.focus(neighbor)])
})

const removing = listening<TokenGroupSnapshot>([key.delete, key.backspace], (state, input) => {
  if (!input.is(key.delete) && !input.is(key.backspace)) return undefined
  if (input.key === undefined || input.inside || !collection.has(state.collection, input.key)) return undefined
  if (isDisabled(state, input.key) || !isRemovable(state, input.key)) return handled(state)

  return handled(state, [act.clickPart(REMOVE, input.key)])
})

const alongAxis = (input: Input<string>) => {
  if (input.is(nav.crossForward)) return createInput(nav.forward, payloadOf(input))
  if (input.is(nav.crossBackward)) return createInput(nav.backward, payloadOf(input))

  return input
}

const navigating = roving({ active: current, strategy: 'focus' })

const moving = listening<TokenGroupSnapshot>([...(navigating.listens ?? []), nav.crossForward, nav.crossBackward], (state, input) => {
  if (input.inside) return undefined

  return navigating(state, alongAxis(input))
})

const selecting = selection<TokenGroupSnapshot, string>({
  value: selectedKeys,
  active: current,
  anchor: tokenGroupShape.anchor,
  mode: modeOf,
  strategy: 'focus',
  keys: [key.space, key.enter],
  selectable: (state, token) => collection.has(state.collection, token) && !isDisabled(state, token),
})

const choosing = listening<TokenGroupSnapshot>(selecting.listens, (state, input) => {
  if (input.inside) return undefined

  return selecting(state, input)
})

export const tokenGroupWidget = defineWidget({
  state: tokenGroupShape,

  step: [entering, leaving, following, losing, removing, moving, choosing],

  output: {
    root: tokenGroupShape.part(
      (state) => [state.options.selection, state.options.disabled] as const,
      ([mode, disabled]) => ({ role: 'grid', 'aria-multiselectable': mode === 'multiple' || undefined, 'aria-disabled': disabled || undefined }),
    ),
    item: tokenGroupShape.part(
      (state, token, data?: TokenItemData) => [tabIndexOf(state, token, data), modeOf.get(state) === undefined ? undefined : isSelected(state, token), isDisabled(state, token, data)] as const,
      ([tabIndex, selected, disabled]) => ({ role: 'gridcell', tabIndex, 'aria-selected': selected, 'data-selected': selected || undefined, 'aria-disabled': disabled || undefined, 'data-disabled': disabled || undefined }),
    ),
    [REMOVE]: tokenGroupShape.part(
      (state, token) => [tabIndexOf(state, token) === 0] as const,
      ([tabStop]) => ({ tabIndex: tabStop ? 0 : -1 }),
    ),
  },
})
