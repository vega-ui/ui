import { RGBColor } from './types'
import { multiply, TO_XYZ, toLinear } from './xyz'

/**
 * Returns the relative luminance of a color, from `0` for black to `1` for
 * white, as WCAG defines it: the CIE Y of the color. The alpha is ignored.
 */
export const getRelativeLuminance = (color: RGBColor) => {
  const [, luminance] = multiply(TO_XYZ[color.space], [color.red, color.green, color.blue].map(toLinear))

  return luminance
}
