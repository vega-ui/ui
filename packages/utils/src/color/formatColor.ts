import { clamp } from '../clamp'
import { RGBColor } from './types'

export interface FormatColorOptions {
  /**
   * Whether the text carries the alpha: `#rrggbbaa` for sRGB, `/ alpha` in
   * `color(display-p3 …)`.
   */
  readonly alpha?: boolean
}

const hexOf = (component: number) => Math.round(clamp(0, component, 1) * 255).toString(16).padStart(2, '0')

const numberOf = (component: number) => String(Math.round(clamp(0, component, 1) * 10000) / 10000)

/**
 * Formats a color like the value of a native `<input type="color">`: a
 * lowercase `#rrggbb` for sRGB, `#rrggbbaa` with `alpha`, and
 * `color(display-p3 r g b)` for Display P3, with ` / a` with `alpha`.
 * Components outside `0` to `1` are clamped.
 */
export const formatColor = (color: RGBColor, { alpha = false }: FormatColorOptions = {}) => {
  const { red, green, blue } = color

  if (color.space === 'srgb') {
    const hex = `#${hexOf(red)}${hexOf(green)}${hexOf(blue)}`

    return alpha ? hex + hexOf(color.alpha) : hex
  }

  const components = [red, green, blue].map(numberOf).join(' ')
  if (!alpha) return `color(${color.space} ${components})`

  return `color(${color.space} ${components} / ${numberOf(color.alpha)})`
}
