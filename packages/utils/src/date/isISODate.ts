const ISO_DATE = /^(\d{4,})-(\d{2})-(\d{2})$/

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

const isLeapYear = (year: number) => year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)

/**
 * Checks that a value is an existing `YYYY-MM-DD` date, the dates
 * `parseISODate` accepts, without creating a `Date`.
 */
export const isISODate = (value?: string): value is string => {
  const match = ISO_DATE.exec(value ?? '')
  if (!match) return false

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12 || day < 1) return false
  if (month === 2 && isLeapYear(year)) return day <= 29

  return day <= DAYS_IN_MONTH[month - 1]
}
