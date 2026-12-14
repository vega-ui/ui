import {
  Calendar,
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
  DateField,
  DateFieldCalendar,
  DateFieldInput,
  DateFieldTrigger,
  DateRangeField,
  DateRangeFieldCalendar,
  DateRangeFieldInput,
  DateRangeFieldTrigger,
  DateTimeField,
  DateTimeFieldCalendar,
  DateTimeFieldInput,
  DateTimeFieldTrigger,
  DayPicker,
  DayPickerCell,
  DayPickerLayout,
  DayPickerScrollerContent,
  DayPickerScrollerLayout,
  MonthField,
  MonthFieldCalendar,
  MonthFieldInput,
  MonthFieldTrigger,
  MonthPicker,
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
  WheelPickerColumn,
  WheelPickerFace,
  WheelPickerOption,
  YearPicker,
  YearPickerCell,
  YearPickerLayout,
  YearPickerScrollerContent,
  YearPickerScrollerLayout,
} from '@vega-ui/react'
import { Glyph } from '../glyph.tsx'
import { range, type Scenarios } from '../scenario.ts'

const DATE_FORMAT = 'MM/dd/yyyy'
const MONTH_FORMAT = 'MM.yyyy'
const TIME_FORMAT = 'HH:mm'
const DATE_TIME_FORMAT = `${DATE_FORMAT}, ${TIME_FORMAT}`

const pad = (value: number) => String(value).padStart(2, '0')

const CalendarHeaderParts = () => (
  <CalendarHeader>
    <CalendarPrevButton square aria-label='Previous'><Glyph /></CalendarPrevButton>
    <CalendarHeading>
      <CalendarViewButton view='month'><CalendarMonthLabel /></CalendarViewButton>
      <CalendarViewButton view='year'><CalendarYearLabel /></CalendarViewButton>
    </CalendarHeading>
    <CalendarNextButton square aria-label='Next'><Glyph /></CalendarNextButton>
  </CalendarHeader>
)

const CalendarYearsParts = () => (
  <CalendarYears>
    <CalendarYearsScroller>
      <YearPickerScrollerContent>
        <YearPickerScrollerLayout><YearPickerCell /></YearPickerScrollerLayout>
      </YearPickerScrollerContent>
    </CalendarYearsScroller>
  </CalendarYears>
)

const CalendarParts = () => (
  <>
    <CalendarHeaderParts />
    <CalendarContent>
      <CalendarDays>
        <CalendarWeekdays format='narrow'><CalendarWeekday /></CalendarWeekdays>
        <CalendarDaysScroller>
          <DayPickerScrollerContent>
            <DayPickerScrollerLayout><DayPickerCell /></DayPickerScrollerLayout>
          </DayPickerScrollerContent>
        </CalendarDaysScroller>
      </CalendarDays>
      <CalendarMonths>
        <MonthPickerLayout><MonthPickerCell /></MonthPickerLayout>
      </CalendarMonths>
      <CalendarYearsParts />
    </CalendarContent>
  </>
)

const MonthCalendarParts = () => (
  <>
    <CalendarHeader>
      <CalendarPrevButton square aria-label='Previous'><Glyph /></CalendarPrevButton>
      <CalendarHeading>
        <CalendarViewButton view='year'><CalendarYearLabel /></CalendarViewButton>
      </CalendarHeading>
      <CalendarNextButton square aria-label='Next'><Glyph /></CalendarNextButton>
    </CalendarHeader>
    <CalendarContent>
      <CalendarMonths>
        <MonthPickerLayout><MonthPickerCell /></MonthPickerLayout>
      </CalendarMonths>
      <CalendarYearsParts />
    </CalendarContent>
  </>
)

const TimeColumns = () => (
  <WheelPicker aria-label='Time'>
    <TimeFieldColumn unit='hour' aria-label='Hours'><TimeFieldOption><WheelPickerFace /></TimeFieldOption></TimeFieldColumn>
    <TimeFieldColumn unit='minute' aria-label='Minutes'><TimeFieldOption><WheelPickerFace /></TimeFieldOption></TimeFieldColumn>
  </WheelPicker>
)

export const scenarios: Scenarios = {
  calendar: {
    vega: (count) => range(count).map((index) => <Calendar key={index}><CalendarParts /></Calendar>),
  },
  dayPicker: {
    vega: (count) => range(count).map((index) => (
      <DayPicker key={index} aria-label={`Days ${index}`}>
        <DayPickerLayout><DayPickerCell /></DayPickerLayout>
      </DayPicker>
    )),
  },
  monthPicker: {
    vega: (count) => range(count).map((index) => (
      <MonthPicker key={index} aria-label={`Month ${index}`} style={{ width: 300 }}>
        <MonthPickerLayout><MonthPickerCell /></MonthPickerLayout>
      </MonthPicker>
    )),
  },
  yearPicker: {
    vega: (count) => range(count).map((index) => (
      <YearPicker key={index} aria-label={`Year ${index}`}>
        <YearPickerLayout><YearPickerCell /></YearPickerLayout>
      </YearPicker>
    )),
  },
  dateField: {
    vega: (count) => range(count).map((index) => (
      <DateField key={index} format={DATE_FORMAT}>
        <DateFieldInput aria-label={`Date ${index}`} placeholder={DATE_FORMAT.toUpperCase()} />
        <Popover placement='bottom-end'>
          <PopoverTrigger asChild><DateFieldTrigger square aria-label='Open calendar'><Glyph /></DateFieldTrigger></PopoverTrigger>
          <PopoverContent>
            <DateFieldCalendar><CalendarParts /></DateFieldCalendar>
          </PopoverContent>
        </Popover>
      </DateField>
    )),
    native: (count) => range(count).map((index) => <input key={index} type='date' aria-label={`Date ${index}`} />),
  },
  timeField: {
    vega: (count) => range(count).map((index) => (
      <TimeField key={index} format={TIME_FORMAT}>
        <TimeFieldInput aria-label={`Time ${index}`} placeholder={TIME_FORMAT} />
        <Popover placement='bottom-end'>
          <PopoverTrigger asChild><TimeFieldTrigger square aria-label='Pick a time'><Glyph /></TimeFieldTrigger></PopoverTrigger>
          <PopoverContent role='dialog' aria-label='Pick a time'><TimeColumns /></PopoverContent>
        </Popover>
      </TimeField>
    )),
    native: (count) => range(count).map((index) => <input key={index} type='time' aria-label={`Time ${index}`} />),
  },
  monthField: {
    vega: (count) => range(count).map((index) => (
      <MonthField key={index} format={MONTH_FORMAT}>
        <MonthFieldInput aria-label={`Month ${index}`} placeholder={MONTH_FORMAT} />
        <Popover placement='bottom-end'>
          <PopoverTrigger asChild><MonthFieldTrigger square aria-label='Open calendar'><Glyph /></MonthFieldTrigger></PopoverTrigger>
          <PopoverContent>
            <MonthFieldCalendar aria-label='Choose a month'><MonthCalendarParts /></MonthFieldCalendar>
          </PopoverContent>
        </Popover>
      </MonthField>
    )),
    native: (count) => range(count).map((index) => <input key={index} type='month' aria-label={`Month ${index}`} />),
  },
  dateRangeField: {
    vega: (count) => range(count).map((index) => (
      <DateRangeField key={index} format={DATE_FORMAT}>
        <DateRangeFieldInput aria-label={`Dates ${index}`} />
        <Popover placement='bottom-end'>
          <PopoverTrigger asChild><DateRangeFieldTrigger square aria-label='Open calendar'><Glyph /></DateRangeFieldTrigger></PopoverTrigger>
          <PopoverContent>
            <DateRangeFieldCalendar><CalendarParts /></DateRangeFieldCalendar>
          </PopoverContent>
        </Popover>
      </DateRangeField>
    )),
    native: (count) => range(count).map((index) => (
      <span key={index}>
        <input type='date' aria-label={`Start ${index}`} />
        <input type='date' aria-label={`End ${index}`} />
      </span>
    )),
  },
  dateTimeField: {
    vega: (count) => range(count).map((index) => (
      <DateTimeField key={index} format={DATE_TIME_FORMAT}>
        <DateTimeFieldInput aria-label={`Date and time ${index}`} placeholder={DATE_TIME_FORMAT.toUpperCase()} />
        <Popover placement='bottom-end'>
          <PopoverTrigger asChild><DateTimeFieldTrigger square aria-label='Pick a date and time'><Glyph /></DateTimeFieldTrigger></PopoverTrigger>
          <PopoverContent role='dialog' aria-label='Pick a date and time'>
            <DateTimeFieldCalendar><CalendarParts /></DateTimeFieldCalendar>
          </PopoverContent>
        </Popover>
      </DateTimeField>
    )),
    native: (count) => range(count).map((index) => <input key={index} type='datetime-local' aria-label={`Date and time ${index}`} />),
  },
  wheelPicker: {
    vega: (count) => {
      const hours = range(24)
      const minutes = range(60)
      return range(count).map((index) => (
        <WheelPicker key={index} aria-label={`Time ${index}`}>
          <WheelPickerColumn aria-label='Hours' loop defaultValue={9}>
            {hours.map((hour) => <WheelPickerOption key={hour} value={hour}><WheelPickerFace>{pad(hour)}</WheelPickerFace></WheelPickerOption>)}
          </WheelPickerColumn>
          <WheelPickerColumn aria-label='Minutes' loop defaultValue={30}>
            {minutes.map((minute) => <WheelPickerOption key={minute} value={minute}><WheelPickerFace>{pad(minute)}</WheelPickerFace></WheelPickerOption>)}
          </WheelPickerColumn>
        </WheelPicker>
      ))
    },
  },
}
