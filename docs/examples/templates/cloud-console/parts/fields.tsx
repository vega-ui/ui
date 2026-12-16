import type { ReactNode } from 'react';
import {
  CalendarContent,
  CalendarDays,
  CalendarDaysScroller,
  CalendarHeader,
  CalendarHeading,
  CalendarMonthLabel,
  CalendarMonths,
  CalendarNextButton,
  CalendarPrevButton,
  CalendarViewButton,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarYearLabel,
  CalendarYears,
  CalendarYearsScroller,
  Checkbox,
  CheckboxCheckedIcon,
  CheckboxIndeterminateIcon,
  CheckboxIndicator,
  CheckboxInput,
  DateRangeField,
  DateRangeFieldCalendar,
  DateRangeFieldInput,
  DateRangeFieldTrigger,
  DayPickerCell,
  DayPickerScrollerContent,
  DayPickerScrollerLayout,
  Icon,
  MonthPickerCell,
  MonthPickerLayout,
  NumberField,
  NumberFieldDecrementButton,
  NumberFieldIncrementButton,
  NumberFieldInput,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectValue,
  TimeField,
  TimeFieldColumn,
  TimeFieldInput,
  TimeFieldOption,
  TimeFieldTrigger,
  WheelPicker,
  WheelPickerFace,
  YearPickerCell,
  YearPickerScrollerContent,
  YearPickerScrollerLayout,
  type CheckboxInputProps,
  type DateRangeFieldProps,
  type NumberFieldProps,
  type SelectProps,
  type TimeFieldProps,
} from '@vega-ui/react';
import { CalendarIcon, CheckIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ClockIcon, MinusIcon, PlusIcon } from '@vega-ui/icons';
import { numberSeparators } from '../format';

interface SelectFieldProps<Value extends string | number> extends SelectProps<Value> {
  id?: string
  placeholder?: string
  label?: string
  display?: ReactNode
  className?: string
}

export function SelectField<Value extends string | number>({ id, placeholder, label, display, className, children, ...props }: SelectFieldProps<Value>) {
  return (
    <Select size='sm' {...props}>
      <SelectCombobox id={id} aria-label={label} className={className}>
        <SelectValue placeholder={placeholder}>{display}</SelectValue>
        <SelectIcon><ChevronDownIcon /></SelectIcon>
      </SelectCombobox>
      <SelectListbox>{children}</SelectListbox>
    </Select>
  );
}

export function CheckboxField({ children, ...props }: CheckboxInputProps) {
  return (
    <Checkbox size='sm'>
      <CheckboxInput {...props} />
      <CheckboxIndicator>
        <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
        <CheckboxIndeterminateIcon><MinusIcon strokeWidth={4} /></CheckboxIndeterminateIcon>
      </CheckboxIndicator>
      {children}
    </Checkbox>
  );
}

export function CheckIcons() {
  return (
    <CheckboxIndicator>
      <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
      <CheckboxIndeterminateIcon><MinusIcon strokeWidth={4} /></CheckboxIndeterminateIcon>
    </CheckboxIndicator>
  );
}

interface NumberInputProps extends NumberFieldProps {
  id?: string
  label: string
  invalid?: boolean
  describedBy?: string
  className?: string
}

export function NumberInput({ id, label, invalid, describedBy, className, ...props }: NumberInputProps) {
  return (
    <NumberField size='sm' maximumFractionDigits={0} decimalSeparator={numberSeparators.decimal} groupSeparator={numberSeparators.group} changeOnWheel={false} {...props}>
      <NumberFieldDecrementButton square aria-label={`Decrease ${label.toLowerCase()}`}><Icon size='xs'><MinusIcon /></Icon></NumberFieldDecrementButton>
      <NumberFieldInput id={id} aria-label={id ? undefined : label} aria-invalid={invalid || undefined} aria-describedby={describedBy} className={className} />
      <NumberFieldIncrementButton square aria-label={`Increase ${label.toLowerCase()}`}><Icon size='xs'><PlusIcon /></Icon></NumberFieldIncrementButton>
    </NumberField>
  );
}

function CalendarNavigation({ children }: { children: ReactNode }) {
  return (
    <CalendarHeader>
      <CalendarPrevButton square aria-label='Previous month'><Icon><ChevronLeftIcon className='cloudConsoleDirectional' /></Icon></CalendarPrevButton>
      <CalendarHeading>{children}</CalendarHeading>
      <CalendarNextButton square aria-label='Next month'><Icon><ChevronRightIcon className='cloudConsoleDirectional' /></Icon></CalendarNextButton>
    </CalendarHeader>
  );
}

function DaysCalendar() {
  return (
    <>
      <CalendarNavigation>
        <CalendarViewButton view='month'><CalendarMonthLabel /></CalendarViewButton>
        <CalendarViewButton view='year'><CalendarYearLabel /></CalendarViewButton>
      </CalendarNavigation>
      <CalendarContent>
        <CalendarDays>
          <CalendarWeekdays>
            <CalendarWeekday />
          </CalendarWeekdays>
          <CalendarDaysScroller>
            <DayPickerScrollerContent>
              <DayPickerScrollerLayout>
                <DayPickerCell />
              </DayPickerScrollerLayout>
            </DayPickerScrollerContent>
          </CalendarDaysScroller>
        </CalendarDays>
        <CalendarMonths>
          <MonthPickerLayout>
            <MonthPickerCell />
          </MonthPickerLayout>
        </CalendarMonths>
        <CalendarYears>
          <CalendarYearsScroller>
            <YearPickerScrollerContent>
              <YearPickerScrollerLayout>
                <YearPickerCell />
              </YearPickerScrollerLayout>
            </YearPickerScrollerContent>
          </CalendarYearsScroller>
        </CalendarYears>
      </CalendarContent>
    </>
  );
}

interface DateRangeInputProps extends Omit<DateRangeFieldProps, 'format'> {
  label: string
  placeholder?: string
  describedBy?: string
  invalid?: boolean
}

export function DateRangeInput({ id, label, placeholder, describedBy, invalid, ...props }: DateRangeInputProps) {
  return (
    <DateRangeField size='sm' format='MM/dd/yyyy' locale='en-US' {...props}>
      <DateRangeFieldInput id={id} aria-label={id ? undefined : label} placeholder={placeholder} aria-describedby={describedBy} aria-invalid={invalid || undefined} />
      <Popover placement='bottom-end'>
        <PopoverTrigger asChild>
          <DateRangeFieldTrigger square aria-label={`Choose ${label.toLowerCase()}`}><Icon><CalendarIcon /></Icon></DateRangeFieldTrigger>
        </PopoverTrigger>
        <PopoverContent>
          <DateRangeFieldCalendar aria-label={label}>
            <DaysCalendar />
          </DateRangeFieldCalendar>
        </PopoverContent>
      </Popover>
    </DateRangeField>
  );
}

interface TimeInputProps extends TimeFieldProps {
  id: string
  label: string
  describedBy?: string
}

export function TimeInput({ id, label, describedBy, ...props }: TimeInputProps) {
  return (
    <TimeField size='sm' {...props}>
      <TimeFieldInput id={id} placeholder='hh:mm' aria-describedby={describedBy} />
      <Popover placement='bottom-end'>
        <PopoverTrigger asChild>
          <TimeFieldTrigger square aria-label={`Choose ${label.toLowerCase()}`}><Icon size='sm'><ClockIcon /></Icon></TimeFieldTrigger>
        </PopoverTrigger>
        <PopoverContent role='dialog' aria-label={`Choose ${label.toLowerCase()}`} className='cloudConsoleWheelPopover'>
          <WheelPicker aria-label={label}>
            <TimeFieldColumn unit='hour' aria-label='Hours' autoFocus><TimeFieldOption><WheelPickerFace /></TimeFieldOption></TimeFieldColumn>
            <span aria-hidden='true' className='cloudConsoleWheelColon'>:</span>
            <TimeFieldColumn unit='minute' aria-label='Minutes'><TimeFieldOption><WheelPickerFace /></TimeFieldOption></TimeFieldColumn>
          </WheelPicker>
        </PopoverContent>
      </Popover>
    </TimeField>
  );
}
