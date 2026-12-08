/**
 * RGB color space of a color: `'srgb'`, the space of hex colors, or
 * `'display-p3'`, the wider space of modern displays.
 */
export type ColorSpace = 'srgb' | 'display-p3'

/**
 * A color as its red, green and blue components in its color space and its
 * alpha, every one from `0` to `1`.
 */
export interface RGBColor {
  readonly space: ColorSpace
  readonly red: number
  readonly green: number
  readonly blue: number
  readonly alpha: number
}

/**
 * A color as its hue from `0` to `360`, its saturation and brightness from
 * `0` to `100` and its alpha from `0` to `1`, the HSB (HSV) model of color
 * pickers over the RGB components of a color space.
 */
export interface HSBColor {
  readonly hue: number
  readonly saturation: number
  readonly brightness: number
  readonly alpha: number
}
