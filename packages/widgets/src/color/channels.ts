import { clamp, ColorSpace, convertColor, formatColor, hsbToRgb, HSBColor, RGBColor, rgbToHsb } from '@vega-ui/utils'

/**
 * A channel of a color: the hue, saturation and brightness of HSB, the red,
 * green and blue of RGB, or the alpha.
 */
export type ColorChannel = 'hue' | 'saturation' | 'brightness' | 'red' | 'green' | 'blue' | 'alpha'

interface ColorChannelRange {
  readonly min: number
  readonly max: number
  readonly step: number
}

/**
 * The range of every channel: the hue in degrees, the saturation,
 * brightness and alpha in percent, the red, green and blue from `0` to `255`.
 */
export const COLOR_CHANNEL_RANGES: Readonly<Record<ColorChannel, ColorChannelRange>> = {
  hue: { min: 0, max: 360, step: 1 },
  saturation: { min: 0, max: 100, step: 1 },
  brightness: { min: 0, max: 100, step: 1 },
  red: { min: 0, max: 255, step: 1 },
  green: { min: 0, max: 255, step: 1 },
  blue: { min: 0, max: 255, step: 1 },
  alpha: { min: 0, max: 100, step: 1 },
}

const RGB_CHANNELS = { red: 'red', green: 'green', blue: 'blue' } as const

const isRGBChannel = (channel: ColorChannel): channel is keyof typeof RGB_CHANNELS => channel in RGB_CHANNELS

/**
 * Keeps the hue of `previous` for a gray, which has no hue of its own, and
 * its saturation for black, which has no saturation either.
 */
export const keepHue = (next: HSBColor, previous: HSBColor | undefined): HSBColor => {
  if (!previous || next.saturation !== 0) return next
  if (next.brightness !== 0) return { ...next, hue: previous.hue }

  return { ...next, hue: previous.hue, saturation: previous.saturation }
}

/**
 * Returns a channel of a color in the units of `COLOR_CHANNEL_RANGES`.
 */
export const getColorChannel = (color: HSBColor, channel: ColorChannel, space: ColorSpace = 'srgb') => {
  if (channel === 'alpha') return color.alpha * 100
  if (isRGBChannel(channel)) return hsbToRgb(color, space)[channel] * 255

  return color[channel]
}

/**
 * Returns the color with one channel changed, given in the units of
 * `COLOR_CHANNEL_RANGES`. Changing red, green or blue keeps the hue of a
 * color that turns gray.
 */
export const setColorChannel = (color: HSBColor, channel: ColorChannel, value: number, space: ColorSpace = 'srgb'): HSBColor => {
  if (channel === 'alpha') return { ...color, alpha: value / 100 }
  if (!isRGBChannel(channel)) return { ...color, [channel]: value }

  const rgb = { ...hsbToRgb(color, space), [channel]: value / 255 }

  return keepHue(rgbToHsb(rgb), color)
}

/**
 * Returns the color in the given space as HSB, a color outside the gamut of
 * the space clipped to it, like a native color input.
 */
export const hsbIn = (color: RGBColor, space: ColorSpace) => {
  const { red, green, blue, alpha } = convertColor(color, space)

  return rgbToHsb({ space, red: clamp(0, red, 1), green: clamp(0, green, 1), blue: clamp(0, blue, 1), alpha })
}

const HUE_STOPS = 6

const cssColorOf = (color: HSBColor, space: ColorSpace) => formatColor(hsbToRgb(color, space), { alpha: true })

/**
 * Returns the color stops of a CSS gradient along a channel of the color,
 * from the minimum to the maximum of the channel. The hue runs through the
 * whole spectrum at full saturation and brightness, the other channels
 * change only themselves.
 */
export const getColorChannelStops = (color: HSBColor, channel: ColorChannel, space: ColorSpace = 'srgb') => {
  if (channel === 'hue') {
    return Array.from({ length: HUE_STOPS + 1 }, (_, index) => cssColorOf({ hue: (index * 360) / HUE_STOPS, saturation: 100, brightness: 100, alpha: 1 }, space)).join(', ')
  }

  const { min, max } = COLOR_CHANNEL_RANGES[channel]

  return [min, max].map((value) => cssColorOf(setColorChannel(color, channel, value, space), space)).join(', ')
}
