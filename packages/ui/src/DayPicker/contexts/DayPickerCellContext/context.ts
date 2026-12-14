'use client';

import { createContext } from '../../../internals/context';
import { CalendarDateFields } from '@vega-ui/i18n';

export interface DayPickerCellContextData {
  /**
   * The day as a `YYYY-MM-DD` string, or `undefined` for an empty overflow cell.
   */
  date?: string

  /**
   * Fields of the day in the calendar system of the picker.
   */
  fields?: CalendarDateFields

  /**
   * Formatted label in the locale and calendar system of the picker.
   */
  label: string

  /**
   * Whether the day belongs to the rendered month; overflow days are not and are `outsideMonth` items.
   */
  inMonth: boolean

  /**
   * Whether the day is today of the picker.
   */
  isToday: boolean
}

export interface DayPickerCellInternalContextData extends DayPickerCellContextData {
  col: number
}

export const [DayPickerCellProvider, useDayPickerCellInternalContext] = createContext<DayPickerCellInternalContextData>('DayPickerCell', () => ({
  col: 0,
  label: '',
  inMonth: false,
  isToday: false,
}))

export const useDayPickerCellContext = (): DayPickerCellContextData => useDayPickerCellInternalContext()
