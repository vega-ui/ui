import { FC } from 'react';
import { Text, TextProps } from '../../../Text';
import { useCalendarWeekdayInternalContext } from '../../contexts';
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

  return (
    <Text role='columnheader' className={csx(style.label, className)} {...props}>
      {children ?? label}
    </Text>
  )
}
