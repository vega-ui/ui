import {
  Icon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  TimeField,
  TimeFieldColumn,
  TimeFieldInput,
  TimeFieldOption,
  TimeFieldTrigger,
  WheelPicker,
  WheelPickerFace,
  type TimeFieldProps,
} from '@vega-ui/react';
import { ClockIcon } from '@vega-ui/icons';

interface HoursFieldProps extends TimeFieldProps {
  label: string
  invalid?: boolean
  describedBy?: string
}

export function HoursField({ id, label, invalid, describedBy, ...props }: HoursFieldProps) {
  return (
    <TimeField size='sm' step={900} {...props}>
      <TimeFieldInput id={id} aria-label={label} placeholder='hh:mm' aria-invalid={invalid} aria-describedby={describedBy} />
      <Popover placement='bottom-end'>
        <PopoverTrigger asChild>
          <TimeFieldTrigger square aria-label={`Choose ${label.toLowerCase()}`}><Icon><ClockIcon /></Icon></TimeFieldTrigger>
        </PopoverTrigger>
        <PopoverContent role='dialog' aria-label={label} className='appointmentsWheelPopup'>
          <WheelPicker aria-label={label}>
            <TimeFieldColumn unit='hour' aria-label='Hours' autoFocus><TimeFieldOption><WheelPickerFace /></TimeFieldOption></TimeFieldColumn>
            <span aria-hidden='true' className='appointmentsWheelColon'>:</span>
            <TimeFieldColumn unit='minute' aria-label='Minutes'><TimeFieldOption><WheelPickerFace /></TimeFieldOption></TimeFieldColumn>
          </WheelPicker>
        </PopoverContent>
      </Popover>
    </TimeField>
  );
}
