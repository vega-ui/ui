import { command, controlled, defineWidget, emptyCollection, handled, internal, keep, listening, state, Step } from '@vega-ui/core'
import * as act from '@vega-ui/core/act'
import * as browser from '@vega-ui/core/browser'
import * as text from '@vega-ui/core/text'
import { ColorSpace, convertColor, formatColor, hsbToRgb, HSBColor, parseColor, RGBColor } from '@vega-ui/utils'
import { ColorChannel, getColorChannel, getColorChannelStops, hsbIn, keepHue, setColorChannel } from './channels'

export const SET_COLOR_VALUE = command<{ readonly to: string }>()('setColorValue')

export const SET_COLOR_CHANNELS = command<{ readonly to: Partial<Record<ColorChannel, number>> }>()('setColorChannels')

/**
 * Color space of a color input, like the `colorspace` attribute of a native
 * `<input type="color">`: `'limited-srgb'` for sRGB colors, written as hex,
 * or `'display-p3'` for the wider gamut of modern displays, written as
 * `color(display-p3 r g b)`.
 */
export type ColorInputSpace = 'limited-srgb' | 'display-p3'

const spaceOf = (colorSpace: ColorInputSpace): ColorSpace => (colorSpace === 'limited-srgb' ? 'srgb' : colorSpace)

const BLACK: HSBColor = { hue: 0, saturation: 0, brightness: 0, alpha: 1 }

const CHANNELS = emptyCollection<ColorChannel>()

export const colorShape = state({
  options: {
    alpha: false,
    colorSpace: 'limited-srgb' as ColorInputSpace,
    onCommitValue: undefined as ((value: string) => void) | undefined,
  },
  owns: { value: controlled('') },
  internal: { hsb: internal(undefined as HSBColor | undefined) },
  collection: () => CHANNELS,
})

type ColorSnapshot = typeof colorShape.__snapshot

export interface ColorFormat {
  readonly alpha: boolean
  readonly colorSpace: ColorInputSpace
}

/**
 * Formats a color as the value of the widget with its `alpha` and
 * `colorSpace`: `#rrggbb` like a native `<input type="color">`, `#rrggbbaa`
 * with `alpha` where a native input gives `color(srgb r g b / a)`, and
 * `color(display-p3 r g b)` in Display P3.
 */
const formatColorValue = (color: HSBColor, { alpha, colorSpace }: ColorFormat) => formatColor(hsbToRgb(color, spaceOf(colorSpace)), { alpha })

/**
 * Returns the color of a value as HSB in the color space of the widget,
 * keeping the hue and saturation of `previous` that a gray or black loses.
 * No color, `''`, keeps `previous`; any other text that is not a color is
 * black, like a native color input.
 */
const parseColorValue = (value: string, format: ColorFormat, previous?: HSBColor): HSBColor => {
  const parsed = parseColor(value)
  if (!parsed) {
    if (value === '' && previous) return previous

    return BLACK
  }

  const color = keepHue(hsbIn(parsed, spaceOf(format.colorSpace)), previous)

  return format.alpha ? color : { ...color, alpha: 1 }
}

/**
 * Returns the color of the widget as HSB: the color last set while the
 * value still shows it, otherwise the color of the value.
 */
export const colorOf = (state: ColorSnapshot): HSBColor => {
  const { hsb, value, options } = state
  if (hsb && formatColorValue(hsb, options) === value) return hsb

  return parseColorValue(value, options, hsb)
}

/**
 * Returns the value of the widget: the given value formatted with its
 * `alpha` and `colorSpace`, `#000000` for a value that is not a color.
 */
export const colorValueOf = (state: ColorSnapshot) => formatColorValue(colorOf(state), state.options)

/**
 * Returns a channel of the color in the units of `COLOR_CHANNEL_RANGES`,
 * rounded to the step of the channel.
 */
export const colorChannelValueOf = (state: ColorSnapshot, channel: ColorChannel) => Math.round(getColorChannel(colorOf(state), channel, spaceOf(state.options.colorSpace)))

const PURE_HUE = { saturation: 100, brightness: 100, alpha: 1 }

const settingChannels: Step<ColorSnapshot> = (state, input) => {
  if (!input.is(SET_COLOR_CHANNELS)) return undefined

  const space = spaceOf(state.options.colorSpace)
  let color = colorOf(state)
  for (const [channel, value] of Object.entries(input.to) as [ColorChannel, number][]) {
    if (value === colorChannelValueOf(state, channel)) continue

    color = setColorChannel(color, channel, value, space)
  }

  if (!state.options.alpha) color = { ...color, alpha: 1 }
  const next = colorShape.hsb.set(state, color)

  return handled(colorShape.value.set(next, formatColorValue(color, state.options)))
}

const settingValue: Step<ColorSnapshot> = (state, input) => {
  if (!input.is(SET_COLOR_VALUE)) return undefined
  if (input.to === '') {
    const kept = colorShape.hsb.set(state, colorOf(state))

    return handled(colorShape.value.set(kept, ''))
  }
  if (!parseColor(input.to)) return undefined

  const color = parseColorValue(input.to, state.options, colorOf(state))
  const next = colorShape.hsb.set(state, color)

  return handled(colorShape.value.set(next, formatColorValue(color, state.options)))
}

const resetting = listening<ColorSnapshot>([browser.reset], (state, input) => {
  if (!input.is(browser.reset)) return undefined
  if (state.options.value !== undefined) return keep(state)

  return keep(colorShape.value.set(colorShape.hsb.set(state, undefined), state.options.defaultValue ?? ''))
})

const committing = listening<ColorSnapshot>([text.commit], (state, input) => {
  if (!input.is(text.commit) || !state.options.onCommitValue) return undefined

  return keep(state, [act.emit('commitValue', state.value)])
})

export const colorWidget = defineWidget({
  state: colorShape,

  step: [settingChannels, settingValue, resetting, committing],

  output: {
    area: colorShape.part(
      (state) => [formatColorValue({ ...PURE_HUE, hue: colorOf(state).hue }, { alpha: false, colorSpace: state.options.colorSpace }), colorValueOf(state)] as const,
      ([hue, color]) => ({ style: { '--color-area-hue': hue, '--color-area-color': color } }),
    ),
    slider: colorShape.part(
      (state, channel) => [getColorChannelStops(colorOf(state), channel, spaceOf(state.options.colorSpace)), colorValueOf(state)] as const,
      ([stops, color]) => ({ style: { '--color-slider-stops': stops, '--color-slider-color': color } }),
    ),
  },
})

const normalized = (color: RGBColor, { alpha, colorSpace }: ColorFormat) => formatColor(convertColor(color, spaceOf(colorSpace)), { alpha })

const FULL_PRECISION: ColorFormat = { alpha: true, colorSpace: 'display-p3' }

/**
 * Whether two texts are the same color in the format of a widget, like
 * `#F00` and `#ff0000`, or in full precision without a format. An empty
 * text, no color, matches only an empty text, and any other text that is
 * not a color matches only the same text.
 */
export const isSameColorValue = (first: string, second: string, format = FULL_PRECISION) => {
  if (first === '' || second === '') return first === second

  const firstColor = parseColor(first)
  const secondColor = parseColor(second)
  if (!firstColor || !secondColor) return first === second

  return normalized(firstColor, format) === normalized(secondColor, format)
}

/**
 * Whether the color is one of the colors, or the color, compared like
 * `isSameColorValue`.
 */
export const includesColorValue = (colors: string | readonly string[] | undefined, color: string, format?: ColorFormat) => {
  if (colors === undefined) return false
  if (typeof colors === 'string') return isSameColorValue(colors, color, format)

  return colors.some((entry) => isSameColorValue(entry, color, format))
}
