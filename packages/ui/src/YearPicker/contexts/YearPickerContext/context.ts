'use client';

import { CalendarValue, createPeriodPicker, yearRules, PeriodShape } from '@vega-ui/widgets/dates';
import { createContext } from '../../../internals/context';
import { createHandle, useChange, useTracked, WidgetHandle } from '../../../internals/widget';
import { CalendarSystem, gregorianCalendar } from '@vega-ui/i18n';
import { GridItemSize, GridItemVariant, GridSelection } from '../../../Grid';

export interface YearPickerInternalContextData {
  handle: WidgetHandle<PeriodShape, unknown>

  /**
   * First day of the focused year, `undefined` until the focused year is known
   * (on the server without `today`).
   */
  year?: string

  /**
   * First day of the year the pages are aligned to: the first focused year.
   */
  anchor?: string
  calendar: CalendarSystem
  size: GridItemSize
  variant: GridItemVariant
  locale: string
  show(date: string, page: HTMLElement): void

  /**
   * Number of years on a page of the scroller.
   */
  period: number

  /**
   * Ref of the scroller element, so the picker knows it is paged.
   */
  pages(element: Element | null): void
}

const defaultPicker = createPeriodPicker(yearRules)

const defaultHandle = createHandle(defaultPicker, defaultPicker.emptyOptions, { id: 'yearPicker' })

export const [YearPickerProvider, useYearPickerInternalContext] = createContext<YearPickerInternalContextData>('YearPickerContext', {
  handle: defaultHandle,
  calendar: gregorianCalendar,
  size: 'xs',
  variant: 'secondary',
  locale: 'en-US',
  show() {},
  period: 12,
  pages() {},
})

export interface YearPickerContextState {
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

export const useYearPickerContext = (): YearPickerContextState => {
  const { handle, year, calendar, locale, size, variant } = useYearPickerInternalContext()
  const changeValue = useChange(handle, 'value')
  const changeFocusedDate = useChange(handle, 'focusedDate')

  return useTracked(handle, tracked, { year, calendar, locale, size, variant, changeValue, changeFocusedDate })
}
