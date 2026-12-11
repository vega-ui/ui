'use client';

import { CalendarValue, createPeriodPicker, monthRules, PeriodShape } from '@vega-ui/widgets/dates';
import { createContext } from '../../../internals/context';
import { createHandle, useChange, useTracked, WidgetHandle } from '../../../internals/widget';
import { CalendarSystem, gregorianCalendar } from '@vega-ui/i18n';
import { GridItemSize, GridItemVariant, GridSelection } from '../../../Grid';

export interface MonthPickerInternalContextData {
  handle: WidgetHandle<PeriodShape, unknown>

  /**
   * First day of the year of the focused month, `undefined` until the focused
   * month is known (on the server without `today`).
   */
  year?: string
  calendar: CalendarSystem
  size: GridItemSize
  variant: GridItemVariant
  locale: string
}

const defaultPicker = createPeriodPicker(monthRules)

const defaultHandle = createHandle(defaultPicker, defaultPicker.emptyOptions, { id: 'monthPicker' })

export const [MonthPickerProvider, useMonthPickerInternalContext] = createContext<MonthPickerInternalContextData>('MonthPickerContext', {
  handle: defaultHandle,
  calendar: gregorianCalendar,
  size: 'xs',
  variant: 'secondary',
  locale: 'en-US',
})

export interface MonthPickerContextState {
  value: CalendarValue<GridSelection>
  focusedDate: string | undefined
  year: string | undefined
  selection: GridSelection
  readOnly: boolean
  min: string | undefined
  max: string | undefined
  calendar: CalendarSystem
  locale: string
  size: GridItemSize
  variant: GridItemVariant
  changeValue(value: CalendarValue<GridSelection>): void
  changeFocusedDate(date: string): void
}

const tracked = {
  value: (state: PeriodShape['__snapshot']) => state.value as CalendarValue<GridSelection>,
  focusedDate: (state: PeriodShape['__snapshot']) => state.focusedDate,
  selection: (state: PeriodShape['__snapshot']) => state.options.selection ?? 'single',
  readOnly: (state: PeriodShape['__snapshot']) => state.options.readOnly ?? false,
  min: (state: PeriodShape['__snapshot']) => state.options.min,
  max: (state: PeriodShape['__snapshot']) => state.options.max,
}

export const useMonthPickerContext = (): MonthPickerContextState => {
  const { handle, year, calendar, locale, size, variant } = useMonthPickerInternalContext()
  const changeValue = useChange(handle, 'value')
  const changeFocusedDate = useChange(handle, 'focusedDate')

  return useTracked(handle, tracked, { year, calendar, locale, size, variant, changeValue, changeFocusedDate })
}
