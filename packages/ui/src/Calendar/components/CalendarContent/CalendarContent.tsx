import { FC, HTMLAttributes } from 'react';
import style from './style.module.css'
import { csx } from '@vega-ui/utils';

export type CalendarContentProps = HTMLAttributes<HTMLDivElement>

/**
 * `CalendarContent` is the main layout container for the calendar body.
 * It is typically used to wrap day, month, and year pickers. Its minimum
 * width follows the size of the `Calendar` through the inherited
 * `--calendar-content-min-inline-size` custom property.
 */
export const CalendarContent: FC<CalendarContentProps> = ({ className, children, ...props }) => {
  return (
    <div className={csx(style.content, className)} {...props}>
      {children}
    </div>
  )
}