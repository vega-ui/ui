import { describe, expect, it } from 'vitest'
import { convertColor, parseColor, rgbToHsb } from '../../color'

describe('rgbToHsb', () => {
  it('converts the primaries, secondaries and grays', () => {
    expect(rgbToHsb(parseColor('#ff0000')!)).toEqual({ hue: 0, saturation: 100, brightness: 100, alpha: 1 })
    expect(rgbToHsb(parseColor('#00ff00')!)).toEqual({ hue: 120, saturation: 100, brightness: 100, alpha: 1 })
    expect(rgbToHsb(parseColor('#0000ff')!)).toEqual({ hue: 240, saturation: 100, brightness: 100, alpha: 1 })
    expect(rgbToHsb(parseColor('#ff00ff')!).hue).toBe(300)
    expect(rgbToHsb(parseColor('#808080')!)).toEqual({ hue: 0, saturation: 0, brightness: (128 / 255) * 100, alpha: 1 })
    expect(rgbToHsb(parseColor('#000000')!).saturation).toBe(0)
  })

  it('reads a gray converted to another color space as a gray', () => {
    const white = convertColor(parseColor('#ffffff')!, 'display-p3')

    expect(rgbToHsb(white)).toMatchObject({ hue: 0, saturation: 0 })
    expect(rgbToHsb(convertColor(parseColor('#808080')!, 'display-p3')).saturation).toBe(0)
  })
})
