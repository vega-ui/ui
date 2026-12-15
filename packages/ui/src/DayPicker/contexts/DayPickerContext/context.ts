'use client';

import { CalendarValue, createPeriodPicker, dayRules, PeriodShape } from '@vega-ui/widgets/dates';
import { createContext } from '../../../internals/context';
import { createHandle, useChange, useTracked, WidgetHandle } from '../../../internals/widget';
import { CalendarSystem, gregorianCalendar } from '@vega-ui/i18n';
import { GridItemSize, GridItemVariant, GridSelection } from '../../../Grid';

export interface DayPickerInternalContextData {
  handle: WidgetHandle<PeriodShape, unknown>
  calendar: CalendarSystem
  size: GridItemSize
  variant: GridItemVariant
  locale: string
  today?: string
  show(date: string, page: HTMLElement): void
}

export const [DayPickerProvider, useDayPickerInternalContext] = createContext<DayPickerInternalContextData>('DayPickerContext', () => {
  const picker = createPeriodPicker(dayRules)

  return {
    handle: createHandle(picker, picker.emptyOptions, { id: 'dayPicker' }),
    calendar: gregorianCalendar,
    size: 'sm',
    variant: 'secondary',
    locale: 'en-US',
    show() {},
  }
})

export interface DayPickerMonthContextData {
  /**
   * First day of the month of the focused day, `undefined` until the focused
   * day is known (on the server without `today`).
   */
  month?: string
  /**
   * First day of the month the scroller pages are counted from: the month of
   * the first focused day.
   */
  anchor?: string
}

export const [DayPickerMonthProvider, useDayPickerMonthContext] = createContext<DayPickerMonthContextData>('DayPickerMonthContext', () => ({}))

export interface DayPickerContextState {
  value: CalendarValue<GridSelection>
  focusedDate: string | undefined
  month: string | undefined
  selection: GridSelection
  readOnly: boolean
  min: string | undefined
  max: string | undefined
  today: string | undefined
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

export const useDayPickerContext = (): DayPickerContextState => {
  const { handle, today, calendar, locale, size, variant } = useDayPickerInternalContext()
  const { month } = useDayPickerMonthContext()
  const changeValue = useChange(handle, 'value')
  const changeFocusedDate = useChange(handle, 'focusedDate')

  return useTracked(handle, tracked, { month, today, calendar, locale, size, variant, changeValue, changeFocusedDate })
}
