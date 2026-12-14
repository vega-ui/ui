import { defineWidget, Entry, source, state } from '@vega-ui/core'
import { ColorFormat, isSameColorValue } from '../color'

export type ColorSwatchEntry = Entry<string, undefined>

const FORMAT: ColorFormat = { alpha: true, colorSpace: 'display-p3' }

export const isSameSwatchColor = (first: string, second: string, format = FORMAT) => isSameColorValue(first, second, format)

export const includesSwatchColor = (colors: string | readonly string[] | undefined, color: string, format = FORMAT) => {
  if (colors === undefined) return false
  if (typeof colors === 'string') return isSameSwatchColor(colors, color, format)

  return colors.some((entry) => isSameSwatchColor(entry, color, format))
}

const entries = source({ key: (entry: ColorSwatchEntry) => entry.key })

export const colorSwatchPickerShape = state({
  options: { items: [] as readonly ColorSwatchEntry[], value: undefined as string | readonly string[] | undefined, format: undefined as ColorFormat | undefined },
  owns: {},
  collection: (options) => entries.of(options.items),
})

type ColorSwatchPickerSnapshot = typeof colorSwatchPickerShape.__snapshot

export const checkedOf = ({ options }: ColorSwatchPickerSnapshot, color: string) => {
  if (options.value === undefined) return undefined

  return includesSwatchColor(options.value, color, options.format)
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
