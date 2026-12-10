import { defineWidget, Entry, source, state } from '@vega-ui/core'
import { isSameColorValue } from '../color'

export type ColorSwatchEntry = Entry<string, undefined>

const FORMAT = { alpha: true, colorSpace: 'display-p3' } as const

export const isSameSwatchColor = (first: string, second: string) => isSameColorValue(first, second, FORMAT)

export const includesSwatchColor = (colors: string | readonly string[] | undefined, color: string) => {
  if (colors === undefined) return false
  if (typeof colors === 'string') return isSameSwatchColor(colors, color)

  return colors.some((entry) => isSameSwatchColor(entry, color))
}

const entries = source({ key: (entry: ColorSwatchEntry) => entry.key })

export const colorSwatchPickerShape = state({
  options: { items: [] as readonly ColorSwatchEntry[], value: undefined as string | readonly string[] | undefined },
  owns: {},
  collection: (options) => entries.of(options.items),
})

type ColorSwatchPickerSnapshot = typeof colorSwatchPickerShape.__snapshot

const checkedOf = ({ options }: ColorSwatchPickerSnapshot, color: string) => {
  if (options.value === undefined) return undefined

  return includesSwatchColor(options.value, color)
}

export const itemPart = {
  ...colorSwatchPickerShape.part(() => [] as const, () => ({})),
  props: colorSwatchPickerShape.part(
    (state, color) => [checkedOf(state, color)] as const,
    ([checked]) => (checked === undefined ? {} : { defaultChecked: checked }),
  ),
}

export const colorSwatchPickerWidget = defineWidget({
  state: colorSwatchPickerShape,

  step: [],

  output: {},
})
