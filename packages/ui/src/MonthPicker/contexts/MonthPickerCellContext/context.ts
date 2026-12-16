'use client';

import { createContext } from '../../../internals/context';
import { CalendarDateFields } from '@vega-ui/i18n';

export interface MonthPickerCellContextData {
  /**
   * The first day of the month as a `YYYY-MM-DD` string.
   */
  date: string

  /**
   * Fields of the month in the calendar system of the picker.
   */
  fields?: CalendarDateFields

  /**
   * Formatted label in the locale and calendar system of the picker.
   */
  label: string
}

export interface MonthPickerCellInternalContextData extends MonthPickerCellContextData {
  col: number
}

export const [MonthPickerCellProvider, useMonthPickerCellInternalContext] = createContext<MonthPickerCellInternalContextData>('MonthPickerCell', () => ({
  col: 0,
  date: '',
  label: '',
}))

export const useMonthPickerCellContext = (): MonthPickerCellContextData => useMonthPickerCellInternalContext()
