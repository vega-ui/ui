'use client';

import { CalendarSystem, gregorianCalendar } from '@vega-ui/i18n';
import { createContext } from '../../../internals/context';
import { CalendarSelection, CalendarSize, CalendarValue, CalendarVariant, CalendarView } from '../../types';
import { createHandle, useChange, useTracked, WidgetHandle } from '../../../internals/widget';
import { createCalendar, CalendarShape, CalendarWidget } from '@vega-ui/widgets/calendar';

export interface CalendarInternalContextState {
  today?: string
  calendar: CalendarSystem
  locale: string
  view: CalendarView
  selection: CalendarSelection
  size: CalendarSize
  variant: CalendarVariant
  disabled?: boolean
  readOnly?: boolean
  headingId?: string
  handle: WidgetHandle<CalendarShape>
  widget: CalendarWidget
  changeFocusedDate(date: string): void
  closeView(): void
  toggleView(view: Exclude<CalendarView, 'day'>): void
  prev(): void
  next(): void
}

const defaultWidget = createCalendar()

export const [CalendarProvider, useCalendarInternalContext] = createContext<CalendarInternalContextState>('CalendarContext', {
  handle: createHandle(defaultWidget, { calendar: gregorianCalendar, today: undefined, min: undefined, max: undefined, isDisabled: () => false, selected: [], autoFocus: undefined, disabled: false, yearsPerPage: 12, granularity: 'day' }, { id: 'calendar' }),
  widget: defaultWidget,
  calendar: gregorianCalendar,
  locale: 'en-US',
  changeFocusedDate() {},
  closeView() {},
  toggleView() {},
  prev() {},
  next() {},
  selection: 'single',
  size: 'xs',
  variant: 'secondary',
  view: 'day',
})

export interface CalendarContextState {
  value: CalendarValue<CalendarSelection> | undefined
  focusedDate: string | undefined
  view: CalendarView
  selection: CalendarSelection
  min: string | undefined
  max: string | undefined
  disabled: boolean
  readOnly: boolean
  today: string | undefined
  calendar: CalendarSystem
  locale: string
  size: CalendarSize
  variant: CalendarVariant
  changeValue(value: CalendarValue<CalendarSelection>): void
  changeFocusedDate(date: string): void
  changeView(view: CalendarView): void
  prev(): void
  next(): void
}

type CalendarState = CalendarShape['__snapshot']

const tracked = {
  value: (state: CalendarState) => state.value as CalendarValue<CalendarSelection> | undefined,
  focusedDate: (state: CalendarState) => state.focusedDate,
  min: (state: CalendarState) => state.options.min,
  max: (state: CalendarState) => state.options.max,
}

export const useCalendarContext = (): CalendarContextState => {
  const { handle, view, selection, disabled = false, readOnly = false, today, calendar, locale, size, variant, prev, next } = useCalendarInternalContext()
  const changeValue = useChange(handle, 'value')
  const changeFocusedDate = useChange(handle, 'focusedDate')
  const changeView = useChange(handle, 'view')

  return useTracked(handle, tracked, { view, selection, disabled, readOnly, today, calendar, locale, size, variant, changeValue, changeFocusedDate, changeView, prev, next })
}
