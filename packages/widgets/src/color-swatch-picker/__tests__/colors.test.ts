import { describe, expect, it } from 'vitest'
import { ColorFormat } from '../../color'
import { includesSwatchColor, isSameSwatchColor } from '../colors'

describe('Edge Cases', () => {
  it('matches a swatch to the picked colors in any color format', () => {
    expect(includesSwatchColor('#0000FF', '#0000ff')).toBe(true)
    expect(includesSwatchColor('#0000ff', '#ff0000')).toBe(false)
    expect(includesSwatchColor(['#ff0000', '#0000ff'], '#ff0000')).toBe(true)
  })

  it('matches a swatch in the format of the enclosing color, so a swatch outside its hex is checked once picked', () => {
    const srgb: ColorFormat = { alpha: false, colorSpace: 'limited-srgb' }

    expect(isSameSwatchColor('#88492d', 'color(display-p3 0.5 0.3 0.2)', srgb)).toBe(true)
    expect(isSameSwatchColor('#88492d', 'color(display-p3 0.5 0.3 0.2)')).toBe(false)
  })
})
