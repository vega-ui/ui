import { describe, expect, it } from 'vitest'
import { getNumberSeparators } from '..'

describe('Critical User Paths', () => {
  it('reads the decimal and group separators of a locale from Intl', () => {
    expect(getNumberSeparators('en-US')).toEqual({ decimal: '.', group: ',' })
    expect(getNumberSeparators('de-DE')).toEqual({ decimal: ',', group: '.' })
  })

  it('keeps the apostrophe the locale groups with', () => {
    const { decimal, group } = getNumberSeparators('de-CH')

    expect(decimal).toBe('.')
    expect(group).toMatch(/^['’]$/)
  })

  it('keeps the space the locale groups with', () => {
    const { decimal, group } = getNumberSeparators('ru-RU')

    expect(decimal).toBe(',')
    expect(group).toMatch(/^[\u00a0\u202f]$/)
  })

  it('accepts the locales argument of Intl', () => {
    expect(getNumberSeparators(['de-DE', 'en-US'])).toEqual({ decimal: ',', group: '.' })
    expect(getNumberSeparators(new Intl.Locale('en-GB'))).toEqual({ decimal: '.', group: ',' })
  })
})

describe('Edge Cases', () => {
  it('reads the group separator of a locale that groups only from five digits', () => {
    expect(getNumberSeparators('es-ES')).toEqual({ decimal: ',', group: '.' })
    expect(getNumberSeparators('pl-PL').group).toMatch(/^[\u00a0\u202f]$/)
  })
})
