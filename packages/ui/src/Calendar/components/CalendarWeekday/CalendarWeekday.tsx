import { FC } from 'react';
import { Text, TextProps } from '../../../Text';
import { useCalendarInternalContext, useCalendarWeekdayInternalContext } from '../../contexts';
import { getWeekdayTextStyle } from '../../helpers';
import { csx } from '@vega-ui/utils';
import style from './style.module.css';

export type CalendarWeekdayProps = TextProps

/**
 * `CalendarWeekday` is a weekday name of `CalendarWeekdays`. Place it as the
 * template of `CalendarWeekdays`; without children it shows the weekday name.
 * It is a `columnheader` of the day grid, outside the keyboard navigation.
 */
export const CalendarWeekday: FC<CalendarWeekdayProps> = ({ children, className, ...props }) => {
  const { label } = useCalendarWeekdayInternalContext()
  const { size } = useCalendarInternalContext()

  return (
    <Text role='columnheader' className={csx(style.label, className)} textStyle={getWeekdayTextStyle(size)} {...props}>
      {children ?? label}
    </Text>
  )
}
