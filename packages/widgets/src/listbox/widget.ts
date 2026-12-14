import {
  collection,
  controlled,
  defineWidget,
  Field,
  focus,
  handled,
  internal,
  keep,
  key,
  listening,
  measure,
  ROOT,
  roving,
  selection,
  SelectionMode,
  state,
  Step,
  timer,
  typeahead,
  TYPEAHEAD,
} from '@vega-ui/core'
import * as act from '@vega-ui/core/act'
import * as browser from '@vega-ui/core/browser'
import { activeIdOf, announcing, emptyOf, entries, filling, HIDDEN, ListboxEntry, ListboxSelected, optionInvariants, optionPart, passingFocus, selectedKeys, valuesOf } from './items'

const listboxShape = state({
  options: { items: [] as readonly ListboxEntry[], mode: 'single' as SelectionMode, disabled: false, typeahead: true },
  owns: { value: controlled(null as ListboxSelected), active: controlled(null as string | null) },
  internal: { anchor: internal(null as string | null), typed: internal('') },
  collection: (options) => entries.of(options.items),
})

type ListboxSnapshot = typeof listboxShape.__snapshot

const selected = selectedKeys(listboxShape.value)

const whenEnabled: Step<ListboxSnapshot> = (state, input) => {
  if (input.is(timer(TYPEAHEAD))) return undefined

  return state.options.disabled ? keep(state) : undefined
}

const startFromSelected: Step<ListboxSnapshot> = (state, input) => {
  if (!input.is(focus.enter) || state.active != null) return undefined

  const keys = selected.get(state)
  const start = state.collection.order.find((key) => keys.includes(key) && collection.isNavigable(state.collection, key))
  if (start === undefined) return undefined

  return handled(listboxShape.active.set(state, start), [act.reveal(start)])
}

const following: Field<ListboxSnapshot, string | null> = {
  ...listboxShape.active,
  set: (state, key) => {
    const moved = listboxShape.active.set(state, key)
    if (key === null || state.options.mode !== 'single') return moved

    return selected.set(moved, [key])
  },
}

const onReset = listening<ListboxSnapshot>([browser.reset], (state, input) => {
  if (!input.is(browser.reset)) return undefined

  const reset = state.options.value === undefined ? listboxShape.value.set(state, state.options.defaultValue ?? emptyOf(state)) : state
  return keep(reset, [act.restoreValues(HIDDEN, valuesOf(reset.value).map(String))])
})

const activating = roving({ active: listboxShape.active, strategy: 'activedescendant', hover: true, page: 10, pageIn: ROOT })
const selecting = roving({ active: following, strategy: 'activedescendant', page: 10, pageIn: ROOT })

const moving = listening<ListboxSnapshot>(activating.listens ?? [], (state, input) => {
  if (input.type === 'nav' || input.is(measure.done)) return selecting(state, input)

  return activating(state, input)
})

export const listboxWidget = defineWidget({
  state: listboxShape,

  step: [
    onReset,
    passingFocus(ROOT),
    whenEnabled,
    filling(selected),
    startFromSelected,
    announcing(moving),
    announcing(selection({
      value: selected,
      active: listboxShape.active,
      anchor: listboxShape.anchor,
      mode: listboxShape.options.mode,
      strategy: 'activedescendant',
      keys: [key.space, key.enter],
      unselectAll: true,
    })),
    announcing(typeahead({ active: following, typed: listboxShape.typed, strategy: 'activedescendant', enabled: listboxShape.options.typeahead })),
  ],

  output: {
    root: {
      ...listboxShape.part(
        (state) => [state.options.mode, state.options.disabled] as const,
        ([mode, disabled]) => ({
          role: 'listbox',
          tabIndex: disabled ? undefined : 0,
          'aria-disabled': disabled || undefined,
          'aria-multiselectable': mode === 'multiple' || undefined,
        }),
      ),
      live: listboxShape.part(
        (state) => [activeIdOf(state)] as const,
        ([activeId]) => ({ 'aria-activedescendant': activeId ?? undefined }),
      ),
    },
    option: optionPart,
  },

  invariants: optionInvariants(listboxShape),
})
