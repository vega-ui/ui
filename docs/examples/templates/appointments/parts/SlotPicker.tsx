import { useId } from 'react';
import { Text, ToggleGroup, ToggleGroupToggle, WheelPicker, WheelPickerColumn, WheelPickerFace, WheelPickerOption } from '@vega-ui/react';
import { STUDIO_ZONE, type Slot } from '../data';
import { formatTime, plural, shiftTime, toMinutes } from '../dates';

export interface SlotOption {
  value: string
  label: string
  minutes: number
  free: boolean
}

export const toSlotOptions = (slots: Slot[], date: string, zone: string): SlotOption[] => slots.map((slot) => {
  const shifted = shiftTime(slot.time, date, STUDIO_ZONE, zone);
  let label = formatTime(shifted.time);
  if (shifted.dayShift > 0) label = `${label} +1`;
  if (shifted.dayShift < 0) label = `${label} −1`;
  return { value: slot.time, label, minutes: toMinutes(shifted.time) + shifted.dayShift * 1440, free: slot.free };
});

const periods = [
  { value: 'morning', label: 'Morning', until: 12 * 60 },
  { value: 'afternoon', label: 'Afternoon', until: 17 * 60 },
  { value: 'evening', label: 'Evening', until: Infinity },
];

const periodOf = (minutes: number) => periods.find((period) => minutes < period.until) ?? periods[2];

interface SlotPickerProps {
  options: SlotOption[]
  value: string
  onChangeValue: (value: string) => void
  wheel: boolean
  label: string
}

function SlotGroups({ options, value, onChangeValue }: Omit<SlotPickerProps, 'wheel' | 'label'>) {
  const id = useId();

  return (
    <div className='appointmentsSlotGroups'>
      {periods.map((period) => {
        const items = options.filter((option) => periodOf(option.minutes) === period);
        if (items.length === 0) return null;
        const freeItems = items.filter((item) => item.free);
        const pressed = freeItems.some((item) => item.value === value) ? value : null;

        return (
          <div key={period.value} className='appointmentsSlotGroup'>
            <div className='appointmentsSlotGroupHeader'>
              <Text id={`${id}-${period.value}`} textStyle='label'>{period.label}</Text>
              <Text textStyle='body-sm' className='appointmentsMuted appointmentsNumeric'>{freeItems.length === 0 ? 'Fully booked' : `${plural(freeItems.length, 'time', 'times')} free`}</Text>
            </div>
            {freeItems.length > 0 && (
              <ToggleGroup
                size='sm'
                aria-labelledby={`${id}-${period.value}`}
                value={pressed}
                onChangeValue={(next) => {
                  if (next !== null) onChangeValue(next);
                }}
                className='appointmentsSlots'
              >
                {freeItems.map((item) => (
                  <ToggleGroupToggle key={item.value} value={item.value} className='appointmentsSlot'>
                    {item.label}
                  </ToggleGroupToggle>
                ))}
              </ToggleGroup>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function SlotPicker({ options, value, onChangeValue, wheel, label }: SlotPickerProps) {
  if (!wheel) return <SlotGroups options={options} value={value} onChangeValue={onChangeValue} />;

  const freeOptions = options.filter((option) => option.free);
  const firstFree = freeOptions.length === 0 ? '' : freeOptions[0].value;

  return (
    <WheelPicker aria-label={label} className='appointmentsWheel'>
      <WheelPickerColumn aria-label='Time' value={value === '' ? firstFree : value} onChangeValue={onChangeValue} className='appointmentsWheelColumn'>
        {freeOptions.map((option) => (
          <WheelPickerOption key={option.value} value={option.value} label={option.label}>
            <WheelPickerFace>{option.label}</WheelPickerFace>
          </WheelPickerOption>
        ))}
      </WheelPickerColumn>
    </WheelPicker>
  );
}
