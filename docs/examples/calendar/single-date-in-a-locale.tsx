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
} from '@vega-ui/react';
import { ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';

export default function SingleDateInALocale() {
  return (
    <Calendar locale='de-DE' defaultValue='2026-03-15'>
      <CalendarHeader>
        <CalendarPrevButton square aria-label='Vorheriger Monat'><Icon><ChevronLeftIcon /></Icon></CalendarPrevButton>
        <CalendarHeading>
          <CalendarViewButton view='month'>
            <CalendarMonthLabel />
          </CalendarViewButton>
          <CalendarViewButton view='year'>
            <CalendarYearLabel />
          </CalendarViewButton>
        </CalendarHeading>
        <CalendarNextButton square aria-label='Nächster Monat'><Icon><ChevronRightIcon /></Icon></CalendarNextButton>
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
        <CalendarMonths aria-label='Monate'>
          <MonthPickerLayout>
            <MonthPickerCell />
          </MonthPickerLayout>
        </CalendarMonths>
        <CalendarYears aria-label='Jahre'>
          <CalendarYearsScroller>
            <YearPickerScrollerContent>
              <YearPickerScrollerLayout>
                <YearPickerCell />
              </YearPickerScrollerLayout>
            </YearPickerScrollerContent>
          </CalendarYearsScroller>
        </CalendarYears>
      </CalendarContent>
    </Calendar>
  );
}
