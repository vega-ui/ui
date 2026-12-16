import type { ReactNode } from 'react';
import {
  Button,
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
  DateTimeField,
  DateTimeFieldCalendar,
  DateTimeFieldColumn,
  DateTimeFieldInput,
  DateTimeFieldTime,
  DateTimeFieldTrigger,
  DayPickerCell,
  DayPickerScrollerContent,
  DayPickerScrollerLayout,
  Icon,
  MonthField,
  MonthFieldCalendar,
  MonthFieldInput,
  MonthFieldTrigger,
  MonthPickerCell,
  MonthPickerLayout,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectValue,
  Text,
  TimeFieldOption,
  WheelPicker,
  WheelPickerFace,
  YearPickerCell,
  YearPickerScrollerContent,
  YearPickerScrollerLayout,
  type CheckboxInputProps,
  type DateRangeFieldProps,
  type DateTimeFieldProps,
  type MonthFieldProps,
  type SelectProps,
} from '@vega-ui/react';
import { CalendarIcon, CheckIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, MinusIcon } from '@vega-ui/icons';
import { useId } from 'react';

interface SelectFieldProps<Value extends string | number> extends SelectProps<Value> {
  placeholder?: string
  label?: string
}

export function SelectField<Value extends string | number>({ id, placeholder, label, children, ...props }: SelectFieldProps<Value>) {
  return (
    <Select size='sm' {...props}>
      <SelectCombobox id={id} aria-label={label}>
        <SelectValue placeholder={placeholder} />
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

function CalendarNavigation({ unit, children }: { unit: 'month' | 'year', children: ReactNode }) {
  return (
    <CalendarHeader>
      <CalendarPrevButton square aria-label={`Previous ${unit}`}><Icon><ChevronLeftIcon className='dataConsoleDirectional' /></Icon></CalendarPrevButton>
      <CalendarHeading>{children}</CalendarHeading>
      <CalendarNextButton square aria-label={`Next ${unit}`}><Icon><ChevronRightIcon className='dataConsoleDirectional' /></Icon></CalendarNextButton>
    </CalendarHeader>
  );
}

function YearsView() {
  return (
    <CalendarYears>
      <CalendarYearsScroller>
        <YearPickerScrollerContent>
          <YearPickerScrollerLayout>
            <YearPickerCell />
          </YearPickerScrollerLayout>
        </YearPickerScrollerContent>
      </CalendarYearsScroller>
    </CalendarYears>
  );
}

function MonthsView() {
  return (
    <CalendarMonths>
      <MonthPickerLayout>
        <MonthPickerCell />
      </MonthPickerLayout>
    </CalendarMonths>
  );
}

function DaysCalendar() {
  return (
    <>
      <CalendarNavigation unit='month'>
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
        <MonthsView />
        <YearsView />
      </CalendarContent>
    </>
  );
}

interface DateRangeInputProps extends Omit<DateRangeFieldProps, 'format'> {
  label: string
  placeholder?: string
}

export function DateRangeInput({ id, label, placeholder, ...props }: DateRangeInputProps) {
  return (
    <DateRangeField size='sm' format='MM/dd/yyyy' locale='en-US' {...props}>
      <DateRangeFieldInput id={id} aria-label={id ? undefined : label} placeholder={placeholder} />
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

interface DateTimeInputProps extends Omit<DateTimeFieldProps, 'format'> {
  label: string
}

export function DateTimeInput({ id, label, ...props }: DateTimeInputProps) {
  const timeLabelId = useId();
  const timeButtonId = useId();

  return (
    <DateTimeField size='sm' format='MM/dd/yyyy, HH:mm' locale='en-US' {...props}>
      <DateTimeFieldInput id={id} />
      <Popover placement='bottom-end'>
        <PopoverTrigger asChild>
          <DateTimeFieldTrigger square aria-label={`Choose ${label.toLowerCase()}`} disabled={props.disabled}><Icon><CalendarIcon /></Icon></DateTimeFieldTrigger>
        </PopoverTrigger>
        <PopoverContent role='dialog' aria-label={label}>
          <DateTimeFieldCalendar>
            <DaysCalendar />
          </DateTimeFieldCalendar>
          <div className='dataConsoleTimeRow'>
            <Text id={timeLabelId} textStyle='body-sm'>Time</Text>
            <Popover placement='top-end'>
              <PopoverTrigger asChild>
                <Button id={timeButtonId} aria-labelledby={`${timeLabelId} ${timeButtonId}`} aria-haspopup='dialog' size='sm' variant='secondary' appearance='ghost'>
                  <DateTimeFieldTime placeholder='--:--' />
                </Button>
              </PopoverTrigger>
              <PopoverContent role='dialog' aria-labelledby={timeLabelId} className='dataConsoleWheel'>
                <WheelPicker aria-labelledby={timeLabelId}>
                  <DateTimeFieldColumn unit='hour' aria-label='Hours' autoFocus><TimeFieldOption><WheelPickerFace /></TimeFieldOption></DateTimeFieldColumn>
                  <span aria-hidden='true' className='dataConsoleWheelColon'>:</span>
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

interface MonthInputProps extends Omit<MonthFieldProps, 'format'> {
  label: string
}

export function MonthInput({ id, label, ...props }: MonthInputProps) {
  return (
    <MonthField size='sm' format='MM/yyyy' locale='en-US' {...props}>
      <MonthFieldInput id={id} placeholder='mm/yyyy' />
      <Popover placement='bottom-end'>
        <PopoverTrigger asChild>
          <MonthFieldTrigger square aria-label={`Choose ${label.toLowerCase()}`}><Icon><CalendarIcon /></Icon></MonthFieldTrigger>
        </PopoverTrigger>
        <PopoverContent>
          <MonthFieldCalendar aria-label={label}>
            <CalendarNavigation unit='year'>
              <CalendarViewButton view='year'><CalendarYearLabel /></CalendarViewButton>
            </CalendarNavigation>
            <CalendarContent>
              <MonthsView />
              <YearsView />
            </CalendarContent>
          </MonthFieldCalendar>
        </PopoverContent>
      </Popover>
    </MonthField>
  );
}
