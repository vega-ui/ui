'use client';

import { createContext } from '../../../internals/context';
import { CalendarDateFields } from '@vega-ui/i18n';

export interface YearPickerCellContextData {
  /**
   * The first day of the year as a `YYYY-MM-DD` string.
   */
  date: string

  /**
   * Fields of the year in the calendar system of the picker.
   */
  fields?: CalendarDateFields

  /**
   * Formatted label in the locale and calendar system of the picker.
   */
  label: string
}

export interface YearPickerCellInternalContextData extends YearPickerCellContextData {
  col: number
}

export const [YearPickerCellProvider, useYearPickerCellInternalContext] = createContext<YearPickerCellInternalContextData>('YearPickerCell', () => ({
  col: 0,
  date: '',
  label: '',
}))

export const useYearPickerCellContext = (): YearPickerCellContextData => useYearPickerCellInternalContext()
