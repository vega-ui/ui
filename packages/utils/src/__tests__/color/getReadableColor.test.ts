import { describe, expect, it } from 'vitest'
import { getReadableColor, parseColor } from '../../color'

const color = (value: string) => parseColor(value)!

describe('getReadableColor', () => {
  it('picks white or black by default and the best of the given candidates', () => {
    expect(getReadableColor(color('#1e3a8a'))).toMatchObject({ red: 1, green: 1, blue: 1 })
    expect(getReadableColor(color('#fde68a'))).toMatchObject({ red: 0, green: 0, blue: 0 })

    const navy = color('#1e3a8a')
    expect(getReadableColor(color('#fde68a'), [color('#fef3c7'), navy])).toBe(navy)
  })

  it('falls back to white or black for an empty list of candidates', () => {
    expect(getReadableColor(color('#1e3a8a'), [])).toMatchObject({ red: 1, green: 1, blue: 1 })
  })
})
