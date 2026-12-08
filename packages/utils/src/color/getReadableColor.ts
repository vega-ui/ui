import { getContrastRatio } from './getContrastRatio'
import { RGBColor } from './types'

const WHITE: RGBColor = { space: 'srgb', red: 1, green: 1, blue: 1, alpha: 1 }

const BLACK: RGBColor = { space: 'srgb', red: 0, green: 0, blue: 0, alpha: 1 }

/**
 * Returns the candidate with the highest contrast on a background, such as
 * the color of a label on a color the user picked. The candidates are white
 * and black unless given, also when the given list is empty.
 */
export const getReadableColor = (background: RGBColor, candidates: readonly RGBColor[] = [WHITE, BLACK]): RGBColor => {
  if (candidates.length === 0) return getReadableColor(background)

  let best = candidates[0]

  for (const candidate of candidates) {
    if (getContrastRatio(background, candidate) > getContrastRatio(background, best)) best = candidate
  }

  return best
}
