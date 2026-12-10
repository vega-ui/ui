import { FC } from 'react';
import { useTextFieldContext } from '../../../TextField/contexts';
import { useSnapshot } from '../../../internals/widget';
import { Calendar, CalendarProps, CalendarSize } from '../../../Calendar';
import { usePopoverInternalContext } from '../../../Popover/contexts';
import { useMonthFieldContext } from '../../contexts';
import { createInput } from '@vega-ui/core';
import { PICK_VALUE, valueOf } from '@vega-ui/widgets/date-field';

export interface MonthFieldCalendarProps extends Omit<CalendarProps, 'size' | 'granularity'> {
  /**
   * Size of the buttons and cells of the calendar.
   * @default the size of the field
   */
  size?: CalendarSize
}

/**
 * MonthFieldCalendar — Calendar adapter for MonthField, the dialog of the
 * WAI-ARIA date picker dialog pattern with months instead of days.
 *
 * It is a `Calendar` with `granularity="month"`: compose it from
 * `CalendarHeader` with the year view button and `CalendarContent` with
 * `CalendarMonths` and `CalendarYears`. It is a `role="dialog"` named by the
 * user with `aria-label` or `aria-labelledby`. Inside an open `Popover` it
 * moves the focus to the selected month, otherwise the month of today,
 * otherwise the first available month.
 *
 * Picking a month writes it into the input like a native month picker,
 * dispatching `input` and `change`, closes the popover and returns the
 * focus to the trigger. Stepping years only moves the focus. A read-only
 * field or input keeps its month.
 */
export const MonthFieldCalendar: FC<MonthFieldCalendarProps> = ({ onChangeValue: _onChangeValue, ...props }) => {
  const { size } = useTextFieldContext()
  const { handle, max, min, calendar, locale, today, readOnly } = useMonthFieldContext()
  const month = useSnapshot(handle, valueOf)
  const popover = usePopoverInternalContext()
  const open = useSnapshot(popover.handle, (state) => state.open)

  const onChangeValue = (iso: string) => {
    if (handle.send(createInput(PICK_VALUE, { to: iso })).answer !== 'handled') return

    popover.close()

    _onChangeValue?.(iso)
  }

  return (
    <Calendar
      role='dialog'
      granularity='month'
      size={size}
      autoFocus={open}
      readOnly={readOnly}
      max={max}
      min={min}
      value={month}
      today={today}
      calendar={calendar}
      locale={locale}
      onChangeValue={onChangeValue}
      {...props}
    />
  )
}
