import { addISODays } from './addISODays'
import { DAYS_IN_WEEK } from './daysInWeek'
import { getISOWeekday } from './getISOWeekday'

/**
 * First day of the week of an ISO `YYYY-MM-DD` day, with the week starting on
 * `weekStartsOn`, `0` for Sunday to `6` for Saturday. The week is the same in
 * every calendar system.
 */
export const getISOWeekStart = (date: string, weekStartsOn: number) => addISODays(date, -((getISOWeekday(date) - weekStartsOn + DAYS_IN_WEEK) % DAYS_IN_WEEK))
