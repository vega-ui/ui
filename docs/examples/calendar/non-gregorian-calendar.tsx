import { createCalendarSystem } from '@vega-ui/i18n';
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
  Text,
  YearPickerCell,
  YearPickerScrollerContent,
  YearPickerScrollerLayout,
} from '@vega-ui/react';
import { ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';
import { useState } from 'react';

const persianCalendar = createCalendarSystem('persian');

export default function NonGregorianCalendar() {
  const [date, setDate] = useState('2026-03-21');

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', justifyItems: 'start', width: '100%' }}>
      <Calendar dir='rtl' locale='fa-IR' calendar={persianCalendar} value={date} onChangeValue={setDate}>
        <CalendarHeader>
          <CalendarPrevButton square aria-label='ماه قبل'><Icon><ChevronLeftIcon /></Icon></CalendarPrevButton>
          <CalendarHeading>
            <CalendarViewButton view='month'><CalendarMonthLabel /></CalendarViewButton>
            <CalendarViewButton view='year'><CalendarYearLabel /></CalendarViewButton>
          </CalendarHeading>
          <CalendarNextButton square aria-label='ماه بعد'><Icon><ChevronRightIcon /></Icon></CalendarNextButton>
        </CalendarHeader>
        <CalendarContent>
          <CalendarDays>
            <CalendarWeekdays format='narrow'>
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
          <CalendarMonths aria-label='ماه‌ها'>
            <MonthPickerLayout>
              <MonthPickerCell />
            </MonthPickerLayout>
          </CalendarMonths>
          <CalendarYears aria-label='سال‌ها'>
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
      <Text style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>Stored value: {date || 'none'}</Text>
    </div>
  );
}
