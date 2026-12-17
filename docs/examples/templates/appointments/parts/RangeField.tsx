import {
  DateRangeField,
  DateRangeFieldCalendar,
  DateRangeFieldInput,
  DateRangeFieldTrigger,
  Icon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  type DateRangeFieldProps,
} from '@vega-ui/react';
import { CalendarIcon } from '@vega-ui/icons';
import { CalendarPopupParts } from './CalendarPopup';

interface RangeFieldProps extends Omit<DateRangeFieldProps, 'format'> {
  name?: string
  invalid?: boolean
  describedBy?: string
}

export function RangeField({ id, name, invalid, describedBy, ...props }: RangeFieldProps) {
  return (
    <DateRangeField format='MM/dd/yyyy' size='sm' {...props}>
      <DateRangeFieldInput id={id} name={name} placeholder='mm/dd/yyyy – mm/dd/yyyy' aria-invalid={invalid} aria-describedby={describedBy} />
      <Popover placement='bottom-end'>
        <PopoverTrigger asChild>
          <DateRangeFieldTrigger square aria-label='Choose dates'><Icon><CalendarIcon /></Icon></DateRangeFieldTrigger>
        </PopoverTrigger>
        <PopoverContent>
          <DateRangeFieldCalendar aria-label='Choose dates'>
            <CalendarPopupParts />
          </DateRangeFieldCalendar>
        </PopoverContent>
      </Popover>
    </DateRangeField>
  );
}
