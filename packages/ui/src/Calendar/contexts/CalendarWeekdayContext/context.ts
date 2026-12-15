'use client';

import { createContext } from '../../../internals/context';

export interface CalendarWeekdayContextData {
  /**
   * Day of the week as in `Date#getDay()`: 0 is Sunday, 6 is Saturday.
   */
  weekday: number

  /**
   * Weekday name in the locale of the `Calendar`.
   */
  label: string
}

export interface CalendarWeekdayInternalContextData extends CalendarWeekdayContextData {
  col: number
}

/**
 * The weekday of the surrounding `CalendarWeekday` template: its column, day
 * of the week and the formatted name.
 */
export const [CalendarWeekdayProvider, useCalendarWeekdayInternalContext] = createContext<CalendarWeekdayInternalContextData>('CalendarWeekdayContext', () => ({
  col: 0,
  weekday: 0,
  label: '',
}))

export const useCalendarWeekdayContext = (): CalendarWeekdayContextData => useCalendarWeekdayInternalContext()
