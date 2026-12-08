import { describe, expect, it } from 'vitest'
import { parseColor } from '../../color'

describe('parseColor', () => {
  it('reads hex colors of every length, with or without #, in any case', () => {
    expect(parseColor('#ff8000')).toEqual({ space: 'srgb', red: 1, green: 128 / 255, blue: 0, alpha: 1 })
    expect(parseColor('F80')).toEqual({ space: 'srgb', red: 1, green: 136 / 255, blue: 0, alpha: 1 })
    expect(parseColor('#ff000080')?.alpha).toBe(128 / 255)
    expect(parseColor('#f008')?.alpha).toBe(136 / 255)
  })

  it('reads color() in sRGB and Display P3 with numbers, percentages and alpha', () => {
    expect(parseColor('color(display-p3 1 0.5 0)')).toEqual({ space: 'display-p3', red: 1, green: 0.5, blue: 0, alpha: 1 })
    expect(parseColor('color(srgb 100% 50% 0% / 25%)')).toEqual({ space: 'srgb', red: 1, green: 0.5, blue: 0, alpha: 0.25 })
  })

  it('rejects any other text', () => {
    expect(parseColor('')).toBeUndefined()
    expect(parseColor('#ff00')).toBeDefined()
    expect(parseColor('#ff000')).toBeUndefined()
    expect(parseColor('red')).toBeUndefined()
    expect(parseColor('color(rec2020 1 0 0)')).toBeUndefined()
    expect(parseColor('color(srgb 1 x 0)')).toBeUndefined()
  })
})
