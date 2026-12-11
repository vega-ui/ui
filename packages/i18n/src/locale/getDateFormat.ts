import { CalendarSystem } from '../types'
import { getNumericDateParts } from './getNumericDateParts'

/**
 * Numeric date of a locale and calendar system as a Unicode date pattern with
 * its literals: `dd.MM.yyyy` in `de-DE`, `MM/dd/yyyy` in `en-US`,
 * `yyyy. MM. dd.` in `ko-KR`. Eras are left out (`yyyy/MM/dd` for `ja-JP` in
 * the Japanese calendar); a calendar that names its months (Hebrew, Chinese)
 * uses the Gregorian order of the locale. Without a locale the runtime locale
 * is used.
 */
export const getDateFormat = (calendar: CalendarSystem, locale?: Intl.LocalesArgument) => {
  const tokens = getNumericDateParts(calendar, locale).map(({ type, value }: { type: string, value: string }) => {
    if (type === 'day') return 'dd'
    if (type === 'month') return 'MM'
    if (type === 'year' || type === 'relatedYear') return 'yyyy'
    if (type === 'literal') return value

    return ''
  })

  return tokens.join('').trim()
}
