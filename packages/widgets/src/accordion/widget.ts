import { command, controlled, defineWidget, Entry, keep, source, state, Step } from '@vega-ui/core'

export const TOGGLE_ITEM = command('toggleItem')

export type AccordionEntry = Entry<string, undefined>

const entries = source({
  key: (entry: AccordionEntry) => entry.key,
})

export const accordionShape = state({
  options: { multiple: false, items: [] as readonly AccordionEntry[] },
  owns: { expanded: controlled([] as readonly string[]) },
  collection: (options) => entries.of(options.items),
})

type AccordionSnapshot = typeof accordionShape.__snapshot

const NONE: readonly string[] = []

const openOf = (state: AccordionSnapshot) => {
  const { expanded } = state
  if (state.options.multiple) return expanded

  const first = state.collection.order.find((value) => expanded.includes(value)) ?? expanded[0]
  return first === undefined ? NONE : [first]
}

export const isOpen = (state: AccordionSnapshot, value: string) => openOf(state).includes(value)

const toggling: Step<AccordionSnapshot> = (state, input) => {
  if (!input.is(TOGGLE_ITEM) || input.value === undefined) return undefined

  const open = openOf(state)
  const wasOpen = open.includes(input.value)
  if (wasOpen === (input.to === true)) return keep(state)
  if (wasOpen) return keep(accordionShape.expanded.set(state, open.filter((value) => value !== input.value)))

  return keep(accordionShape.expanded.set(state, state.options.multiple ? [...open, input.value] : [input.value]))
}

export const accordionWidget = defineWidget({
  state: accordionShape,
  step: [toggling],
})
