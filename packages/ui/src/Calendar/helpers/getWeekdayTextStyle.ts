import { CalendarSize } from '../types';
import { TextStyle } from '../../Text';

const textStyles: Record<CalendarSize, TextStyle> = {
  sm: 'body-sm',
  md: 'body-lg',
  lg: 'body-lg',
}

export const getWeekdayTextStyle = (size: CalendarSize) => textStyles[size]
