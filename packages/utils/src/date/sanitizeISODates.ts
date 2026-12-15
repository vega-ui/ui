import { isISODate } from './isISODate'

/**
 * Keeps only existing `YYYY-MM-DD` dates: a single malformed date becomes
 * `null`, malformed dates in an array are dropped, `undefined` stays `undefined`.
 */
export const sanitizeISODates = (value: string | string[] | undefined) => {
  if (value === undefined) return undefined
  if (!Array.isArray(value)) return isISODate(value) ? value : null

  return value.filter(date => isISODate(date))
}
