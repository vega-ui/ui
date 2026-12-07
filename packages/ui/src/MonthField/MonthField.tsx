import { FC } from 'react';
import { useWidget, widgetEnvironment } from '../internals/widget';
import { TextField, TextFieldProps } from '../TextField';
import { MonthFieldProvider } from './contexts';
import { CalendarSystem, gregorianCalendar } from '@vega-ui/i18n';
import { parseISODate } from '@vega-ui/utils';
import { useToday } from '../internals/calendar';
import { dateFieldWidget } from '@vega-ui/widgets/date-field';

export interface MonthFieldProps extends Omit<TextFieldProps, 'defaultValue'> {
  /**
   * Controlled month as the `YYYY-MM-DD` string of its first day, `''` while
   * the field has no complete month. Any other day stands for its month.
   */
  value?: string

  /**
   * Initial month for uncontrolled usage as the `YYYY-MM-DD` string of any of
   * its days. Defaults to `''`, an empty field.
   */
  defaultValue?: string

  /**
   * Called with the `YYYY-MM-DD` first day of the month when it changes, `''`
   * when the text is emptied or incomplete.
   */
  onChangeValue?(value: string): void

  /**
   * Month format pattern used for input masking and parsing.
   * Defines the order of the month and year segments.
   *
   * Examples:
   * - "MM.yyyy"
   * - "MM/yy"
   * - "yyyy-MM"
   */
  format: string

  /**
   * Character used to separate the segments in the input.
   *
   * Examples:
   * - "."
   * - "/"
   * - "-"
   */
  separator: string

  /**
   * Earliest allowed month as a `YYYY-MM-DD` string of any of its days.
   * Earlier months cannot be picked in the calendar and make a typed value
   * invalid, like a native input.
   */
  min?: string

  /**
   * Latest allowed month as a `YYYY-MM-DD` string of any of its days.
   * Later months cannot be picked in the calendar and make a typed value
   * invalid, like a native input.
   */
  max?: string

  /**
   * Disables the field like a native `disabled` input: the input and the
   * trigger are disabled, and the month is not submitted.
   */
  disabled?: boolean

  /**
   * Makes the field read-only like a native `readonly` input: the input is
   * `readonly`, the calendar still opens to show the month, and picking a
   * month does not change it. The month is still submitted.
   */
  readOnly?: boolean

  /**
   * Today as a `YYYY-MM-DD` string, passed to `MonthFieldCalendar` and used to
   * read a two-digit year (`yy`) of `format`: within 80 years before and 19
   * years after the year of today. Defaults to the date of the device, read
   * after hydration and followed when the day or the time zone changes.
   */
  today?: string

  /**
   * Calendar system the month is typed and picked in. The value stays the
   * `YYYY-MM-DD` first day of the month of that system.
   * Defaults to the Gregorian calendar.
   */
  calendar?: CalendarSystem

  /**
   * BCP 47 locale of the calendar popup (month names), e.g. `de-DE`. The
   * typed format still comes from `format`.
   * @default "en-US"
   */
  locale?: string
}

/**
 * MonthField — a month input, the counterpart of a native
 * `<input type="month">`: a masked text input of a month and a year, with a
 * calendar of months under a single TextField interface.
 *
 * The value is the `YYYY-MM-DD` first day of the month, so it works with any
 * calendar system and with the dates of `Calendar` and `MonthPicker`.
 */
export const MonthField: FC<MonthFieldProps> = ({
  format,
  separator,
  max: _max,
  min: _min,
  disabled,
  readOnly,
  calendar = gregorianCalendar,
  locale,
  today: _today,
  value,
  defaultValue = '',
  onChangeValue,
  children,
  ...props
}) => {
  const today = useToday(_today)
  const min = parseISODate(_min) ? _min : undefined
  const max = parseISODate(_max) ? _max : undefined
  const handle = useWidget(dateFieldWidget, { type: 'month', format, separator, calendar, today, min, max, disabledDates: undefined, value, defaultValue, onChangeValue }, widgetEnvironment)

  return (
    <MonthFieldProvider
      handle={handle}
      max={max}
      min={min}
      disabled={disabled}
      readOnly={readOnly}
      calendar={calendar}
      locale={locale}
      today={today}
    >
      <TextField {...props}>
        {children}
      </TextField>
    </MonthFieldProvider>
  )
}
