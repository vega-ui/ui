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
  DayPickerCell,
  DayPickerScrollerContent,
  DayPickerScrollerLayout,
  Icon,
  MonthPickerCell,
  MonthPickerLayout,
  YearPickerCell,
  YearPickerScrollerContent,
  YearPickerScrollerLayout,
  useCalendarWeekdayContext,
  useMonthPickerCellContext,
  useYearPickerCellContext,
} from '@vega-ui/react';
import { ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';

function isLeapYear(year: number) {
  if (year % 400 === 0) return true;
  if (year % 100 === 0) return false;

  return year % 4 === 0;
}

function Weekday() {
  const { weekday } = useCalendarWeekdayContext();
  const isWeekend = weekday === 0 || weekday === 6;

  if (!isWeekend) return <CalendarWeekday />;

  return <CalendarWeekday style={{ color: 'var(--label-quaternary)' }} />;
}

function QuarterMonth() {
  const { label, fields } = useMonthPickerCellContext();

  if (!fields) return <MonthPickerCell />;

  const quarter = Math.ceil(fields.month / 3);

  return <MonthPickerCell aria-label={`${label}, quarter ${quarter}`}>{label} · Q{quarter}</MonthPickerCell>;
}

function LeapYear() {
  const { label, fields } = useYearPickerCellContext();

  if (!fields || !isLeapYear(fields.year)) return <YearPickerCell />;

  return <YearPickerCell aria-label={`${label}, leap year`} style={{ fontWeight: 700 }}>{label}*</YearPickerCell>;
}

export default function WeekdayMonthYearTemplates() {
  return (
    <Calendar locale='en-US' defaultFocusedDate='2026-11-01' defaultView='month'>
      <CalendarHeader>
        <CalendarPrevButton square aria-label='Previous month'><Icon><ChevronLeftIcon /></Icon></CalendarPrevButton>
        <CalendarHeading>
          <CalendarViewButton view='month'><CalendarMonthLabel /></CalendarViewButton>
          <CalendarViewButton view='year'><CalendarYearLabel /></CalendarViewButton>
        </CalendarHeading>
        <CalendarNextButton square aria-label='Next month'><Icon><ChevronRightIcon /></Icon></CalendarNextButton>
      </CalendarHeader>
      <CalendarContent>
        <CalendarDays>
          <CalendarWeekdays>
            <Weekday />
          </CalendarWeekdays>
          <CalendarDaysScroller>
            <DayPickerScrollerContent>
              <DayPickerScrollerLayout>
                <DayPickerCell />
              </DayPickerScrollerLayout>
            </DayPickerScrollerContent>
          </CalendarDaysScroller>
        </CalendarDays>
        <CalendarMonths aria-label='Months'>
          <MonthPickerLayout format='short'>
            <QuarterMonth />
          </MonthPickerLayout>
        </CalendarMonths>
        <CalendarYears aria-label='Years'>
          <CalendarYearsScroller>
            <YearPickerScrollerContent>
              <YearPickerScrollerLayout>
                <LeapYear />
              </YearPickerScrollerLayout>
            </YearPickerScrollerContent>
          </CalendarYearsScroller>
        </CalendarYears>
      </CalendarContent>
    </Calendar>
  );
}
