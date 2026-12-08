import { describe, expect, it } from 'vitest'
import { getRelativeLuminance, parseColor } from '../../color'

describe('getRelativeLuminance', () => {
  it('gives 0 for black, 1 for white and the CIE Y of a color in its own space', () => {
    expect(getRelativeLuminance(parseColor('#000000')!)).toBe(0)
    expect(getRelativeLuminance(parseColor('#ffffff')!)).toBeCloseTo(1)
    expect(getRelativeLuminance(parseColor('#ff0000')!)).toBeCloseTo(0.2126, 4)
    expect(getRelativeLuminance(parseColor('color(display-p3 1 0 0)')!)).toBeCloseTo(0.229, 3)
  })
})
