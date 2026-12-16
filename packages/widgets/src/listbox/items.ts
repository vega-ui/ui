import { AnyShape, Browser, collection, Collection, Entry, Field, focus, Identified, idOf, Input, Invariant, keep, listening, Part, SelectionMode, setOf, source, Step, timer, TYPEAHEAD, watch } from '@vega-ui/core'
import * as act from '@vega-ui/core/act'
import * as browser from '@vega-ui/core/browser'
import * as text from '@vega-ui/core/text'

export const HIDDEN = 'hidden'

export type ListboxValue = string | number
export type ListboxSelected = ListboxValue | null | readonly ListboxValue[]

export interface ListboxItemData {
  readonly value: ListboxValue
  readonly disabled?: boolean
  readonly label: string
  readonly autoFocus?: boolean
}

export type ListboxEntry = Entry<string, ListboxItemData>

export type ListboxOptionData = Pick<ListboxItemData, 'value' | 'disabled'>

export interface ListboxState extends Browser, Identified {
  readonly options: { readonly items: readonly ListboxEntry[]; readonly value?: ListboxSelected }
  readonly settings: object
  readonly collection: Collection<string>
  readonly timers: ReadonlyMap<string, number>
  readonly value: ListboxSelected
  readonly active: string | null
}

export interface ListboxShape extends AnyShape {
  readonly __snapshot: ListboxState
  readonly __key: string
}

export interface OptionFields<State> {
  readonly active: Field<State, string | null>
  readonly typed: Field<State, string>
}

export const entries = source({
  key: (entry: ListboxEntry) => entry.key,
  disabled: (entry) => entry.data.disabled ?? false,
  label: (entry) => entry.data.label,
})

const NO_KEYS: readonly string[] = []

const keysByValue = new WeakMap<readonly ListboxEntry[], Map<ListboxValue, string[]>>()

const indexOf = (items: readonly ListboxEntry[]) => {
  const cached = keysByValue.get(items)
  if (cached) return cached

  const index = new Map<ListboxValue, string[]>()
  for (const entry of items) {
    const keys = index.get(entry.data.value)
    if (keys) keys.push(entry.key)
    else index.set(entry.data.value, [entry.key])
  }

  keysByValue.set(items, index)
  return index
}

export const keysOf = (state: ListboxState, value: ListboxValue): readonly string[] => indexOf(state.options.items).get(value) ?? NO_KEYS

export const valuesOf = (selected: ListboxSelected): readonly ListboxValue[] => {
  if (selected == null) return []
  return typeof selected === 'object' ? selected : [selected]
}

export const optionDataOf = (state: ListboxState, key: string) => {
  const position = state.collection.index.get(key)
  return position === undefined ? undefined : state.options.items[position].data
}

export const valueOf = (state: ListboxState, key: string) => optionDataOf(state, key)?.value

export const autoFocusOf = (state: ListboxState) => state.options.items.find((entry) => entry.data.autoFocus && collection.isNavigable(state.collection, entry.key))?.key ?? null

export const emptyOf = (state: { readonly options: { readonly mode: SelectionMode } }): ListboxSelected => (state.options.mode === 'single' ? null : [])

const sameSelected = (previous: ListboxSelected, next: ListboxSelected) => {
  if (previous === next) return true
  if (previous == null || next == null || typeof previous !== 'object' || typeof next !== 'object') return false
  return previous.length === next.length && previous.every((value, position) => value === next[position])
}

const selectedKeysOf = (state: ListboxState) => valuesOf(state.value).flatMap((selected) => keysOf(state, selected))

export const selectedKeys = <State extends ListboxState & { readonly options: { readonly mode: SelectionMode } }>(value: Field<State, ListboxSelected>): Field<State, readonly string[]> => ({
  name: 'value',
  get: selectedKeysOf,
  set: (state, keys) => {
    const values = [...new Set(keys.map((key) => valueOf(state, key)).filter((selected): selected is ListboxValue => selected !== undefined))]
    const next = state.options.mode === 'single' ? (values[0] ?? null) : values
    return sameSelected(state.value, next) ? state : value.set(state, next)
  },
})

export const isSelected = (state: ListboxState, key: string, data: ListboxOptionData | undefined = optionDataOf(state, key)) => {
  if (data === undefined || state.value == null) return false
  if (typeof state.value !== 'object') return state.value === data.value

  return setOf(state.value).has(data.value)
}

export const activeIdOf = (state: ListboxState) => (state.active !== null && collection.has(state.collection, state.active) ? idOf(state, 'option', state.active) : null)

export const optionPart: Part<ListboxState, string, ListboxOptionData> = {
  select: (state, key, data = optionDataOf(state, key)) => [idOf(state, 'option', key), isSelected(state, key, data), data?.disabled === true],
  render: ([id, selected, disabled]) => ({
    role: 'option',
    id,
    'aria-selected': selected,
    'aria-disabled': disabled || undefined,
  }),
  live: {
    select: (state, key, data = optionDataOf(state, key)) => [state.active === key, isSelected(state, key, data)],
    render: ([active, selected]) => ({ 'data-active': active === true || undefined, 'aria-selected': selected === true }),
  },
  watch: [
    watch.key((state: ListboxState) => state.active),
    watch.keys(selectedKeysOf),
  ],
}

export const activeExists = <State extends ListboxState>(active: Field<State, string | null>): Invariant<State> => ({
  check: (state) => state.active === null || collection.isNavigable(state.collection, state.active),
  repair: (state, before) => {
    const position = state.active === null ? undefined : before.collection.index.get(state.active)
    if (position === undefined) return active.set(state, null)

    return active.set(state, collection.nearest(state.collection, position))
  },
})

export const optionInvariants = <State extends ListboxState & { readonly typed: string }>(fields: OptionFields<State>): Readonly<Record<string, Invariant<State>>> => ({
  activeExists: activeExists(fields.active),
  typedExpires: {
    check: (state) => state.typed === '' || state.timers.has(TYPEAHEAD),
    repair: (state) => fields.typed.set(state, ''),
  },
})

export const announcing = <State extends ListboxState, PartName extends string>(step: Step<State, string, PartName>): Step<State, string, PartName | typeof HIDDEN> => listening<State, string, PartName | typeof HIDDEN>(step.listens ?? [], (state, input) => {
  const result = step(state, input)
  if (!result || result.state.value === state.value) return result

  return { ...result, actions: [...result.actions, act.selectValues(HIDDEN, valuesOf(result.state.value).map(String))] }
})

export const resetting = <State extends ListboxState & { readonly options: { readonly mode: SelectionMode; readonly defaultValue?: ListboxSelected } }>(value: Field<State, ListboxSelected>): Step<State, string, typeof HIDDEN> => listening([browser.reset], (state, input) => {
  if (!input.is(browser.reset)) return undefined

  const reset = state.options.value === undefined ? value.set(state, state.options.defaultValue ?? emptyOf(state)) : state
  return keep(reset, [act.restoreValues(HIDDEN, valuesOf(reset.value).map(String))])
})

export const whenEnabled = <State extends ListboxState & { readonly options: { readonly disabled: boolean; readonly readOnly?: boolean } }>(state: State, input: Input<string>) => {
  if (input.is(timer(TYPEAHEAD))) return undefined

  return state.options.disabled || state.options.readOnly ? keep(state) : undefined
}

export const passingFocus = <State extends ListboxState, PartName extends string>(part: PartName): Step<State, string, PartName> => listening([focus.enter, focus.move], (state, input) => {
  if (input.part !== HIDDEN) return undefined
  if (!input.is(focus.enter) && !input.is(focus.move)) return undefined

  return keep(state, [act.focusPart(part)])
})

const enabledKeyOf = (state: ListboxState, value: string) => state.options.items.find(({ data }) => data.disabled !== true && String(data.value) === value)?.key

export const filling = <State extends ListboxState>(selected: Field<State, readonly string[]>): Step<State, string> => listening([text.change], (state, input) => {
  if (!input.is(text.change) || input.part !== HIDDEN) return undefined

  const keys = (input.values ?? []).map((value) => enabledKeyOf(state, value)).filter((key): key is string => key !== undefined)
  if (keys.length === 0) return keep(state)

  return keep(selected.set(state, keys))
})
