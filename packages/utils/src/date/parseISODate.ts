const ISO_DATE = /^(\d{4,})-(\d{2})-(\d{2})$/

/**
 * Parses a `YYYY-MM-DD` string into a local date at the start of the day:
 * midnight, or the first hour of a day daylight saving time starts at
 * midnight.
 * Returns `undefined` for a missing, malformed or non-existent date
 * (e.g. `2025-02-31`), like a native `<input type="date">` sanitizes it
 * to an empty value.
 */
export const parseISODate = (value?: string): Date | undefined => {
  const match = ISO_DATE.exec(value ?? '')
  if (!match) return undefined

  const [, year, month, day] = match.map(Number)
  const date = new Date(year, month - 1, day)
  date.setFullYear(year)

  return date.getMonth() === month - 1 && date.getDate() === day ? date : undefined
}
