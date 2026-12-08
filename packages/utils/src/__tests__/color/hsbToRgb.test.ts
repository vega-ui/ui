import { describe, expect, it } from 'vitest'
import { formatColor, hsbToRgb, parseColor, rgbToHsb } from '../../color'

describe('hsbToRgb', () => {
  it('round-trips every hex through HSB in the given space', () => {
    for (const hex of ['#3b82f6', '#ff8000', '#123456', '#fefefe', '#000000', '#ff00ff']) {
      expect(formatColor(hsbToRgb(rgbToHsb(parseColor(hex)!)))).toBe(hex)
    }

    expect(hsbToRgb({ hue: 0, saturation: 100, brightness: 100, alpha: 1 }, 'display-p3').space).toBe('display-p3')
  })
})
