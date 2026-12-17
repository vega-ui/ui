'use client';

import { CalendarSystem, gregorianCalendar } from '@vega-ui/i18n';
import { createContext } from '../../../internals/context';
import { CalendarSelection, CalendarValue, CalendarView } from '../../types';
import { createHandle, useChange, useTracked, WidgetHandle } from '../../../internals/widget';
import { createCalendar, CalendarShape, CalendarWidget } from '@vega-ui/widgets/calendar';

export interface CalendarInternalContextState {
  today?: string
  calendar: CalendarSystem
  locale: string
  view: CalendarView
  selection: CalendarSelection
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

export const [CalendarProvider, useCalendarInternalContext] = createContext<CalendarInternalContextState>('CalendarContext', () => {
  const widget = createCalendar()

  return {
    handle: createHandle(widget, { calendar: gregorianCalendar, today: undefined, min: undefined, max: undefined, isDisabled: () => false, selected: [], autoFocus: undefined, disabled: false, yearsPerPage: 12, granularity: 'day', selection: 'single' }, { id: 'calendar' }),
    widget,
    calendar: gregorianCalendar,
    locale: 'en-US',
    changeFocusedDate() {},
    closeView() {},
    toggleView() {},
    prev() {},
    next() {},
    selection: 'single',
    view: 'day',
  }
})

export interface CalendarContextState {
  value: CalendarValue<CalendarSelection>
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
  changeValue(value: CalendarValue<CalendarSelection>): void
  changeFocusedDate(date: string): void
  changeView(view: CalendarView): void
  prev(): void
  next(): void
}

type CalendarState = CalendarShape['__snapshot']

const tracked = {
  value: (state: CalendarState) => state.value,
  focusedDate: (state: CalendarState) => state.focusedDate,
  min: (state: CalendarState) => state.options.min,
  max: (state: CalendarState) => state.options.max,
}

export const useCalendarContext = (): CalendarContextState => {
  const { handle, view, selection, disabled = false, readOnly = false, today, calendar, locale, prev, next } = useCalendarInternalContext()
  const changeValue = useChange(handle, 'value')
  const changeFocusedDate = useChange(handle, 'focusedDate')
  const changeView = useChange(handle, 'view')

  return useTracked(handle, tracked, { view, selection, disabled, readOnly, today, calendar, locale, changeValue, changeFocusedDate, changeView, prev, next })
}
