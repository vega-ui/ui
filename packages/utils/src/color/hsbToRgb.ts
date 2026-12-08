import { ColorSpace, HSBColor, RGBColor } from './types'

/**
 * Converts hue, saturation and brightness to the RGB components of a color
 * in the given color space.
 */
export const hsbToRgb = ({ hue, saturation, brightness, alpha }: HSBColor, space: ColorSpace = 'srgb'): RGBColor => {
  const value = brightness / 100
  const chroma = value * (saturation / 100)
  const component = (offset: number) => {
    const position = (offset + hue / 60) % 6

    return value - chroma * Math.max(0, Math.min(position, 4 - position, 1))
  }

  return { space, red: component(5), green: component(3), blue: component(1), alpha }
}
