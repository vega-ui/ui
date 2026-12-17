import {
  CalendarContent,
  CalendarDays,
  CalendarDaysScroller,
  CalendarHeader,
  CalendarHeading,
  CalendarMonthLabel,
  CalendarNextButton,
  CalendarPrevButton,
  CalendarViewButton,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarYearLabel,
  CalendarMonths,
  CalendarYears,
  CalendarYearsScroller,
  DateTimeField,
  DateTimeFieldCalendar,
  DateTimeFieldInput,
  DateTimeFieldTrigger,
  DayPickerCell,
  DayPickerScrollerContent,
  DayPickerScrollerLayout,
  Icon,
  MonthPickerCell,
  MonthPickerLayout,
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
  YearPickerCell,
  YearPickerScrollerContent,
  YearPickerScrollerLayout,
} from '@vega-ui/react';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon, ClockIcon } from '@vega-ui/icons';

interface DateTimeInputProps {
  id: string
  value: string
  min?: string
  disabled?: boolean
  describedBy?: string
  pickerLabel: string
  onChangeValue(value: string): void
}

export function DateTimeInput({ id, value, min, disabled, describedBy, pickerLabel, onChangeValue }: DateTimeInputProps) {
  return (
    <DateTimeField size='sm' format='MM/dd/yyyy, HH:mm' value={value} min={min} disabled={disabled} onChangeValue={onChangeValue}>
      <DateTimeFieldInput id={id} aria-describedby={describedBy} />
      <Popover placement='bottom-end'>
        <PopoverTrigger asChild>
          <DateTimeFieldTrigger square aria-label={pickerLabel}><Icon><CalendarIcon /></Icon></DateTimeFieldTrigger>
        </PopoverTrigger>
        <PopoverContent role='dialog' aria-label={pickerLabel}>
          <DateTimeFieldCalendar>
            <CalendarHeader>
              <CalendarPrevButton square aria-label='Previous month'><Icon className='workspaceDirectional'><ChevronLeftIcon /></Icon></CalendarPrevButton>
              <CalendarHeading>
                <CalendarViewButton view='month'><CalendarMonthLabel /></CalendarViewButton>
                <CalendarViewButton view='year'><CalendarYearLabel /></CalendarViewButton>
              </CalendarHeading>
              <CalendarNextButton square aria-label='Next month'><Icon className='workspaceDirectional'><ChevronRightIcon /></Icon></CalendarNextButton>
            </CalendarHeader>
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
          </DateTimeFieldCalendar>
        </PopoverContent>
      </Popover>
    </DateTimeField>
  );
}

interface TimeInputProps {
  id: string
  value: string
  disabled?: boolean
  pickerLabel: string
  onChangeValue(value: string): void
}

export function TimeInput({ id, value, disabled, pickerLabel, onChangeValue }: TimeInputProps) {
  return (
    <TimeField size='sm' step={900} value={value} disabled={disabled} onChangeValue={onChangeValue}>
      <TimeFieldInput id={id} />
      <Popover placement='bottom-end'>
        <PopoverTrigger asChild>
          <TimeFieldTrigger square aria-label={pickerLabel}><Icon><ClockIcon /></Icon></TimeFieldTrigger>
        </PopoverTrigger>
        <PopoverContent role='dialog' aria-label={pickerLabel} className='workspaceWheelPopover'>
          <WheelPicker aria-label={pickerLabel}>
            <TimeFieldColumn unit='hour' aria-label='Hours' autoFocus><TimeFieldOption><WheelPickerFace /></TimeFieldOption></TimeFieldColumn>
            <span aria-hidden='true' className='workspaceWheelColon'>:</span>
            <TimeFieldColumn unit='minute' aria-label='Minutes'><TimeFieldOption><WheelPickerFace /></TimeFieldOption></TimeFieldColumn>
          </WheelPicker>
        </PopoverContent>
      </Popover>
    </TimeField>
  );
}
