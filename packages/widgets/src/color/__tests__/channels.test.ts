import { describe, expect, it } from 'vitest'
import { getColorChannel, getColorChannelStops, setColorChannel } from '../channels'

describe('Critical User Paths', () => {
  it('reads and writes the RGB and alpha channels in their own units', () => {
    const color = { hue: 0, saturation: 100, brightness: 100, alpha: 0.5 }

    expect(getColorChannel(color, 'red')).toBe(255)
    expect(getColorChannel(color, 'alpha')).toBe(50)
    expect(setColorChannel(color, 'green', 255)).toMatchObject({ hue: 60, saturation: 100, brightness: 100 })
    expect(setColorChannel({ ...color, hue: 240 }, 'blue', 0)).toMatchObject({ hue: 240, saturation: 100, brightness: 0 })
  })
})

describe('Edge Cases', () => {
  it('runs the hue through the spectrum and every other channel from its minimum to its maximum', () => {
    const color = { hue: 0, saturation: 100, brightness: 100, alpha: 1 }

    expect(getColorChannelStops(color, 'hue').split(', ')).toHaveLength(7)
    expect(getColorChannelStops(color, 'brightness')).toBe('#000000ff, #ff0000ff')
    expect(getColorChannelStops(color, 'alpha')).toBe('#ff000000, #ff0000ff')
  })
})
