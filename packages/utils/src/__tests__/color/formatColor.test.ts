import { describe, expect, it } from 'vitest'
import { formatColor } from '../../color'

describe('formatColor', () => {
  it('writes sRGB as a lowercase hex and adds the alpha only when asked', () => {
    const color = { space: 'srgb', red: 1, green: 0.5, blue: 0, alpha: 0.5 } as const

    expect(formatColor(color)).toBe('#ff8000')
    expect(formatColor(color, { alpha: true })).toBe('#ff800080')
  })

  it('writes Display P3 as color() and clamps the components', () => {
    const color = { space: 'display-p3', red: 1.2, green: 0.123456, blue: -0.1, alpha: 0.5 } as const

    expect(formatColor(color)).toBe('color(display-p3 1 0.1235 0)')
    expect(formatColor(color, { alpha: true })).toBe('color(display-p3 1 0.1235 0 / 0.5)')
  })
})
