import { describe, expect, it } from 'vitest'
import { getContrastRatio, parseColor } from '../../color'

const color = (value: string) => parseColor(value)!

describe('getContrastRatio', () => {
  it('gives 21 for black on white, 1 for a color on itself and the WCAG ratio in between', () => {
    expect(getContrastRatio(color('#000000'), color('#ffffff'))).toBeCloseTo(21)
    expect(getContrastRatio(color('#3b82f6'), color('#3b82f6'))).toBe(1)
    expect(getContrastRatio(color('#767676'), color('#ffffff'))).toBeCloseTo(4.54, 2)
  })

  it('reads a display-p3 color in its own space', () => {
    expect(getContrastRatio(color('color(display-p3 1 1 1)'), color('#000000'))).toBeCloseTo(21)
  })
})
