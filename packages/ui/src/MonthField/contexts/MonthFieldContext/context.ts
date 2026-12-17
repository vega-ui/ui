'use client';

import { createContext } from '../../../internals/context';
import { createHandle, WidgetHandle } from '../../../internals/widget';
import { TextFieldSize } from '../../../TextField';
import { CalendarSystem, gregorianCalendar } from '@vega-ui/i18n';
import { dateFieldShape, dateFieldWidget } from '@vega-ui/widgets/date-field';

export interface MonthFieldContextState {
  handle: WidgetHandle<typeof dateFieldShape>
  size: TextFieldSize
  calendar: CalendarSystem
  locale?: string
  today?: string
  disabled?: boolean
  readOnly?: boolean
  min?: string
  max?: string
}

export const [MonthFieldProvider, useMonthFieldContext] = createContext<MonthFieldContextState>('MonthFieldContext', () => ({
  handle: createHandle(dateFieldWidget, {
    type: 'month',
    format: 'MM.yyyy',
    calendar: gregorianCalendar,
    today: undefined,
    min: undefined,
    max: undefined,
    disabledDates: undefined,
  }, { id: 'month-field' }),
  size: 'md',
  calendar: gregorianCalendar,
}))
