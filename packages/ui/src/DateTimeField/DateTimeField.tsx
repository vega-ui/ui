import { FC } from 'react';
import { useWidget } from '../internals/widget';
import { TextField, TextFieldProps } from '../TextField';
import { DateTimeFieldProvider } from './contexts';
import { CalendarDatesDisabled } from '../Calendar';
import { parseISODateTime } from '@vega-ui/utils';
import { CalendarSystem, gregorianCalendar } from '@vega-ui/i18n';
import { useToday } from '../internals/calendar';
import { dateTimeFieldWidget } from '@vega-ui/widgets/date-time-field';

export interface DateTimeFieldProps extends Omit<TextFieldProps, 'defaultValue'> {
  /**
   * Controlled date and time as a `YYYY-MM-DDTHH:mm` string (with `:ss` when
   * the format has seconds), `''` while the field has no complete value.
   */
  value?: string

  /**
   * Initial date and time for uncontrolled usage, like `value`.
   * Defaults to `''`, an empty field.
   */
  defaultValue?: string

  /**
   * Called with the date and time when they change, `''` when the text is
   * emptied or incomplete.
   */
  onChangeValue?(value: string): void

  /**
   * Format of the typed date and time, a Unicode date pattern: `dd` is the
   * day, `MM` the month, `yyyy` or `yy` the year, `HH` the hours, `mm` the
   * minutes and `ss` the seconds, and every character other than a Latin
   * letter is shown as is. The seconds are typed and turned on the wheels
   * only when the format has `ss`.
   *
   * Examples:
   * - "dd.MM.yyyy, HH:mm"
   * - "MM/dd/yyyy HH:mm:ss"
   * - "yyyy-MM-dd HH:mm"
   */
  format: string
  
  /**
   * Step of the date and time in seconds, counted from `min` (from
   * 1970-01-01T00:00 without it), like the `step` of a native
   * `datetime-local` input: a value off the step makes the input invalid
   * (`stepMismatch`). ArrowUp / ArrowDown move the time segment under the
   * caret to its next value on the step, wrapping around its range: the
   * minutes by `step / 60` when that divides an hour (900 by 15), the hours
   * by `step / 3600` when that divides a day (7200 by 2), the seconds by
   * `step` when it divides a minute (30); a segment the step passes only in
   * whole larger units stays put (60 keeps the seconds), and any other step
   * (90) moves by one. The wheels offer the same values. A step past `min`
   * or `max` stops at the bound. `'any'` takes every second, and a step that
   * is not positive works as the default. The seconds are typed only with a
   * `format` that has `ss`; without it they stay `00`, so a step that is not
   * a whole number of minutes makes some values invalid.
   *
   * Defaults to `60`, or to `1` with a `format` that has `ss`: a native input
   * shows the seconds when its step is below a minute.
   */
  step?: number | 'any'
  
  /**
   * Minimum allowed date–time as a `YYYY-MM-DDTHH:mm[:ss]` string.
   * Dates earlier than this value cannot be selected
   * in the calendar and make a typed value invalid, like a native input.
   */
  min?: string
  
  /**
   * Maximum allowed date–time as a `YYYY-MM-DDTHH:mm[:ss]` string.
   * Dates later than this value cannot be selected
   * in the calendar and make a typed value invalid, like a native input.
   */
  max?: string
  
  /**
   * Rules for disabling specific dates in the calendar.
   * Can be used to block ranges, weekdays, or custom conditions.
   */
  disabledDates?: CalendarDatesDisabled
  
  /**
   * Disables the field like a native `disabled` input: the input, the
   * trigger and the time wheels are disabled, and the value is not submitted.
   */
  disabled?: boolean

  /**
   * Makes the field read-only like a native `readonly` input: the input is
   * `readonly`, the calendar and the time wheels still open to show the
   * timestamp, and picking a day or turning a wheel does not change it. The
   * value is still submitted.
   */
  readOnly?: boolean

  /**
   * Today as a `YYYY-MM-DD` string, passed to `DateTimeFieldCalendar` and
   * used to read a two-digit year (`yy`) of `format`: within 80 years
   * before and 19 years after the year of today. Defaults to the date of the
   * device, read after hydration and followed when the day or the time zone
   * changes.
   */
  today?: string
  
  /**
   * Calendar system the date is typed and picked in. The value stays a
   * `YYYY-MM-DDTHH:mm[:ss]` string.
   * Defaults to the Gregorian calendar.
   */
  calendar?: CalendarSystem
  
  /**
   * BCP 47 locale of the calendar popup (month and day names, first day of
   * the week), e.g. `de-DE`. The typed format still comes from `format`.
   * @default "en-US"
   */
  locale?: string
}

/**
 * DateTimeField — a high-level input component for selecting and editing
 * combined date and time values.
 *
 * Purpose:
 * Provides a unified interface that combines a masked text input and an
 * optional calendar picker to work with date–time values.
 *
 * Features:
 * - Supports configurable date and time formats.
 * - Steps the time by `step` seconds like a native `datetime-local` input.
 * - Shares a native input ref between input and calendar components to enable imperative updates and proper DOM event dispatching.
 *
 * This component acts as the orchestration layer, coordinating formatting,
 * parsing, validation, and synchronization between all DateTimeField parts.
 */
export const DateTimeField: FC<DateTimeFieldProps> = ({
  format,
  step,
  max: _max,
  min: _min,
  disabledDates,
  disabled,
  readOnly,
  calendar = gregorianCalendar,
  locale,
  today: _today,
  value,
  defaultValue = '',
  onChangeValue,
  size = 'md',
  children,
  ...props
}) => {
  const today = useToday(_today)
  const min = parseISODateTime(_min) ? _min : undefined
  const max = parseISODateTime(_max) ? _max : undefined
  const handle = useWidget(dateTimeFieldWidget, {
    format,
    step,
    calendar,
    today,
    min,
    max,
    disabledDates,
    value,
    defaultValue,
    onChangeValue,
  })

  return (
    <DateTimeFieldProvider
      handle={handle}
      size={size}
      max={max}
      min={min}
      disabled={disabled}
      readOnly={readOnly}
      disabledDates={disabledDates}
      calendar={calendar}
      locale={locale}
      today={today}
    >
      <TextField size={size} {...props}>
        {children}
      </TextField>
    </DateTimeFieldProvider>
  )
}