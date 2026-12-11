import { describe, expect, it } from 'vitest'
import { convertColor, formatColor } from '../../color'

describe('convertColor', () => {
  it('converts sRGB to Display P3 and back', () => {
    const red = { space: 'srgb', red: 1, green: 0, blue: 0, alpha: 1 } as const
    const p3 = convertColor(red, 'display-p3')

    expect(formatColor(p3)).toBe('color(display-p3 0.917488 0.200287 0.138561)')
    expect(formatColor(convertColor(p3, 'srgb'))).toBe('#ff0000')
  })

  it('leaves a color of the same space and the alpha as they are', () => {
    const color = { space: 'display-p3', red: 1, green: 0, blue: 0, alpha: 0.3 } as const

    expect(convertColor(color, 'display-p3')).toBe(color)
    expect(convertColor(color, 'srgb').alpha).toBe(0.3)
    expect(convertColor(color, 'srgb').red).toBeGreaterThan(1)
  })
})
