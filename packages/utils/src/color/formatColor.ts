import { clamp } from '../clamp'
import { RGBColor } from './types'

export interface FormatColorOptions {
  /**
   * Whether the text carries the alpha: `#rrggbbaa` for sRGB, `/ alpha` in
   * `color(display-p3 …)` when the color is not opaque.
   */
  readonly alpha?: boolean
}

const hexOf = (component: number) => Math.round(clamp(0, component, 1) * 255).toString(16).padStart(2, '0')

const numberOf = (component: number) => String(Math.round(clamp(0, component, 1) * 1000000) / 1000000)

/**
 * Formats a color as a lowercase `#rrggbb` for sRGB, like the value of a
 * native `<input type="color">`, or `#rrggbbaa` with `alpha`, where a native
 * input gives `color(srgb r g b / a)`. Display P3 is
 * `color(display-p3 r g b)` with six decimals, like a native input, and
 * ` / a` with `alpha` when the color is not opaque. Components outside `0`
 * to `1` are clamped.
 */
export const formatColor = (color: RGBColor, { alpha = false }: FormatColorOptions = {}) => {
  const { red, green, blue } = color

  if (color.space === 'srgb') {
    const hex = `#${hexOf(red)}${hexOf(green)}${hexOf(blue)}`

    return alpha ? hex + hexOf(color.alpha) : hex
  }

  const components = [red, green, blue].map(numberOf).join(' ')
  const opacity = numberOf(color.alpha)
  if (!alpha || opacity === '1') return `color(${color.space} ${components})`

  return `color(${color.space} ${components} / ${opacity})`
}
