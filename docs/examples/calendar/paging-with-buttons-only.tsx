import {
  Calendar,
  CalendarContent,
  CalendarDays,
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
  DayPickerCell,
  DayPickerLayout,
  Icon,
  MonthPickerCell,
  MonthPickerLayout,
  YearPickerCell,
  YearPickerLayout,
} from '@vega-ui/react';
import { ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';

export default function PagingWithButtonsOnly() {
  return (
    <Calendar locale='en-US' defaultFocusedDate='2026-11-09'>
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
            <CalendarWeekday />
          </CalendarWeekdays>
          <DayPickerLayout>
            <DayPickerCell />
          </DayPickerLayout>
        </CalendarDays>
        <CalendarMonths aria-label='Months'>
          <MonthPickerLayout>
            <MonthPickerCell />
          </MonthPickerLayout>
        </CalendarMonths>
        <CalendarYears aria-label='Years'>
          <YearPickerLayout>
            <YearPickerCell />
          </YearPickerLayout>
        </CalendarYears>
      </CalendarContent>
    </Calendar>
  );
}
