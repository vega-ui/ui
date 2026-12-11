import { FC } from 'react';
import { useWidget, widgetEnvironment } from '../internals/widget';
import { TextField, TextFieldProps } from '../TextField';
import { TimeFieldProvider } from './contexts';
import { timeFieldWidget } from '@vega-ui/widgets/time-field';

export interface TimeFieldProps extends Omit<TextFieldProps, 'defaultValue'> {
  /**
   * Controlled time as a `HH:mm` string (`HH:mm:ss` when the format has
   * seconds), `''` while the field has no complete value.
   */
  value?: string

  /**
   * Initial time for uncontrolled usage, like `value`.
   * Defaults to `''`, an empty field.
   */
  defaultValue?: string

  /**
   * Called with the time when it changes, `''` when the text is emptied or
   * incomplete.
   */
  onChangeValue?(value: string): void

  /**
   * Time format used for input masking and parsing, in the notation of
   * Unicode date patterns like `DateTimeField.format`.
   *
   * Examples:
   * - "HH:mm" — hours and minutes.
   * - "HH:mm:ss" — hours, minutes, and seconds.
   */
  format?: 'HH:mm' | 'HH:mm:ss'

  /**
   * Earliest allowed time as a `HH:mm` or `HH:mm:ss` string. Like a native
   * `<input type="time">`, an earlier time makes the input invalid.
   */
  min?: string

  /**
   * Latest allowed time as a `HH:mm` or `HH:mm:ss` string. Like a native
   * `<input type="time">`, a later time makes the input invalid.
   */
  max?: string

  /**
   * Step of the time in seconds, counted from `min` (from midnight without
   * it), like the `step` of a native `<input type="time">`: a time off the
   * step makes the input invalid (`stepMismatch`). ArrowUp / ArrowDown move
   * the segment under the caret to its next value on the step, wrapping
   * around its range: the minutes by `step / 60` when that divides an hour
   * (900 by 15), the hours by `step / 3600` when that divides a day (7200 by
   * 2), the seconds by `step` when it divides a minute (30); a segment the
   * step passes only in whole larger units stays put (60 keeps the seconds),
   * and any other step (90) moves by one. The wheels offer the same values.
   * A step past `min` or `max` stops at the bound. `'any'` takes every
   * second, and a step that is not positive works as the default. The
   * seconds are typed only with `format="HH:mm:ss"`; with `HH:mm` they stay
   * `00`, so a step that is not a whole number of minutes makes some times
   * invalid.
   *
   * Defaults to `60`, or to `1` with `format="HH:mm:ss"`: a native input
   * shows the seconds when its step is below a minute.
   */
  step?: number | 'any'

  /**
   * Disables the field like a native `disabled` input: the input, the trigger
   * and the wheels are disabled, and the time is not submitted.
   */
  disabled?: boolean

  /**
   * Makes the field read-only like a native `readonly` input: the input is
   * `readonly`, the wheels still open to show the time, and turning them does
   * not change it. The time is still submitted.
   */
  readOnly?: boolean
}

/**
 * TimeField — a masked time input with its value on the root.
 *
 * The time is a `HH:mm` or `HH:mm:ss` string reported by `onChangeValue`;
 * the input shows it by `format`. A time outside `min` and `max` makes the
 * input invalid, and resetting the surrounding form restores `defaultValue`.
 */
export const TimeField: FC<TimeFieldProps> = ({
  format = 'HH:mm',
  min,
  max,
  step,
  disabled,
  readOnly,
  value,
  defaultValue = '',
  onChangeValue,
  ...props
}) => {
  const handle = useWidget(timeFieldWidget, { format, min, max, step, value, defaultValue, onChangeValue }, widgetEnvironment)

  return (
    <TimeFieldProvider handle={handle} disabled={disabled} readOnly={readOnly}>
      <TextField {...props} />
    </TimeFieldProvider>
  )
}
