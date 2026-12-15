import { isISODate } from './isISODate'

/**
 * Parses a `YYYY-MM-DD` string into a local date at the start of the day:
 * midnight, or the first hour of a day daylight saving time starts at
 * midnight.
 * Returns `undefined` for a missing, malformed or non-existent date
 * (e.g. `2025-02-31`), like a native `<input type="date">` sanitizes it
 * to an empty value.
 */
export const parseISODate = (value?: string): Date | undefined => {
  if (!isISODate(value)) return undefined

  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  date.setFullYear(year)

  return date
}
