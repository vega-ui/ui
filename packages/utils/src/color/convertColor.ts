import { ColorSpace, RGBColor } from './types'
import { FROM_XYZ, fromLinear, multiply, TO_XYZ, toLinear } from './xyz'

/**
 * Converts a color to another RGB color space through CIE XYZ. A color
 * outside the gamut of the target space gets components outside `0` to `1`;
 * `formatColor` clamps them.
 */
export const convertColor = (color: RGBColor, space: ColorSpace): RGBColor => {
  if (color.space === space) return color

  const linear = [color.red, color.green, color.blue].map(toLinear)
  const [red, green, blue] = multiply(FROM_XYZ[space], multiply(TO_XYZ[color.space], linear)).map(fromLinear)

  return { space, red, green, blue, alpha: color.alpha }
}
