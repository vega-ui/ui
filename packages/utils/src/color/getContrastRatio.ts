import { getRelativeLuminance } from './getRelativeLuminance'
import { RGBColor } from './types'

/**
 * Returns the WCAG contrast ratio of two colors, from `1` for the same
 * luminance to `21` for black on white. WCAG asks for at least `4.5` for
 * text and `3` for large text and controls. The alpha is ignored, so blend
 * a translucent color with what is under it first.
 */
export const getContrastRatio = (first: RGBColor, second: RGBColor) => {
  const firstLuminance = getRelativeLuminance(first)
  const secondLuminance = getRelativeLuminance(second)
  const lighter = Math.max(firstLuminance, secondLuminance)
  const darker = Math.min(firstLuminance, secondLuminance)

  return (lighter + 0.05) / (darker + 0.05)
}
