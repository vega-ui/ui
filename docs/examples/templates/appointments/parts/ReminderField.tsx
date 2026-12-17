import { useId } from 'react';
import {
  Button,
  DateTimeField,
  DateTimeFieldCalendar,
  DateTimeFieldColumn,
  DateTimeFieldInput,
  DateTimeFieldTime,
  DateTimeFieldTrigger,
  Icon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Text,
  TimeFieldOption,
  WheelPicker,
  WheelPickerFace,
  type DateTimeFieldProps,
} from '@vega-ui/react';
import { CalendarClockIcon } from '@vega-ui/icons';
import { CalendarPopupParts } from './CalendarPopup';

interface ReminderFieldProps extends Omit<DateTimeFieldProps, 'format'> {
  name?: string
  invalid?: boolean
  describedBy?: string
}

export function ReminderField({ id, name, invalid, describedBy, value = '', min = '', max = '', onChangeValue, ...props }: ReminderFieldProps) {
  const timeLabelId = useId();
  const timeButtonId = useId();

  const keepInRange = (date: string) => {
    const picked = `${date}T${value.slice(11) || '00:00'}`;
    if (min !== '' && picked < min) onChangeValue?.(min);
    if (max !== '' && picked > max) onChangeValue?.(max);
  };

  return (
    <DateTimeField format='MM/dd/yyyy, HH:mm' size='sm' value={value} min={min} max={max} onChangeValue={onChangeValue} {...props}>
      <DateTimeFieldInput id={id} name={name} placeholder='mm/dd/yyyy, hh:mm' aria-invalid={invalid} aria-describedby={describedBy} />
      <Popover placement='bottom-end'>
        <PopoverTrigger asChild>
          <DateTimeFieldTrigger square aria-label='Choose reminder date and time'><Icon><CalendarClockIcon /></Icon></DateTimeFieldTrigger>
        </PopoverTrigger>
        <PopoverContent role='dialog' aria-label='Choose reminder date and time'>
          <DateTimeFieldCalendar onChangeValue={keepInRange}>
            <CalendarPopupParts />
          </DateTimeFieldCalendar>
          <div className='appointmentsPopupTime'>
            <Text id={timeLabelId} textStyle='body-sm'>Time</Text>
            <Popover placement='top-end'>
              <PopoverTrigger asChild>
                <Button type='button' id={timeButtonId} aria-labelledby={`${timeLabelId} ${timeButtonId}`} aria-haspopup='dialog' size='sm' variant='secondary' appearance='ghost'>
                  <DateTimeFieldTime placeholder='--:--' />
                </Button>
              </PopoverTrigger>
              <PopoverContent role='dialog' aria-labelledby={timeLabelId} className='appointmentsWheelPopup'>
                <WheelPicker aria-labelledby={timeLabelId}>
                  <DateTimeFieldColumn unit='hour' aria-label='Hours' autoFocus><TimeFieldOption><WheelPickerFace /></TimeFieldOption></DateTimeFieldColumn>
                  <span aria-hidden='true' className='appointmentsWheelColon'>:</span>
                  <DateTimeFieldColumn unit='minute' aria-label='Minutes'><TimeFieldOption><WheelPickerFace /></TimeFieldOption></DateTimeFieldColumn>
                </WheelPicker>
              </PopoverContent>
            </Popover>
          </div>
        </PopoverContent>
      </Popover>
    </DateTimeField>
  );
}
