import { HSBColor, RGBColor } from './types'

const EPSILON = 1e-9

const hueOf = ({ red, green, blue }: RGBColor, max: number, delta: number) => {
  if (delta < EPSILON) return 0
  if (max === red) return (60 * ((green - blue) / delta) + 360) % 360
  if (max === green) return 60 * ((blue - red) / delta) + 120

  return 60 * ((red - green) / delta) + 240
}

/**
 * Converts the RGB components of a color to hue, saturation and brightness
 * in the same color space. A gray has the hue `0`, black the saturation `0`;
 * a difference left by a conversion between color spaces, below `1e-9`,
 * counts as none, so a gray stays a gray.
 */
export const rgbToHsb = (color: RGBColor): HSBColor => {
  const max = Math.max(color.red, color.green, color.blue)
  const min = Math.min(color.red, color.green, color.blue)
  const delta = max - min

  return {
    hue: hueOf(color, max, delta),
    saturation: max < EPSILON || delta < EPSILON ? 0 : (delta / max) * 100,
    brightness: max * 100,
    alpha: color.alpha,
  }
}
