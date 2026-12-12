import { useState } from 'react';
import {
  Calendar,
  CalendarContent,
  CalendarHeader,
  CalendarHeading,
  CalendarMonths,
  CalendarNextButton,
  CalendarPrevButton,
  CalendarViewButton,
  CalendarYearLabel,
  CalendarYears,
  CalendarYearsScroller,
  Icon,
  MonthPickerCell,
  MonthPickerLayout,
  Text,
  YearPickerCell,
  YearPickerScrollerContent,
  YearPickerScrollerLayout,
} from '@vega-ui/react';
import { ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';

const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

export default function MonthGranularity() {
  const [month, setMonth] = useState('2026-03-01');

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-8)', justifyItems: 'start', width: '100%' }}>
      <Calendar granularity='month' locale='en-US' value={month} onChangeValue={setMonth}>
        <CalendarHeader>
          <CalendarPrevButton square aria-label='Previous year'><Icon><ChevronLeftIcon /></Icon></CalendarPrevButton>
          <CalendarHeading>
            <CalendarViewButton view='year'><CalendarYearLabel /></CalendarViewButton>
          </CalendarHeading>
          <CalendarNextButton square aria-label='Next year'><Icon><ChevronRightIcon /></Icon></CalendarNextButton>
        </CalendarHeader>
        <CalendarContent>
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
      </Calendar>
      <Text textStyle='body-sm' aria-live='polite' style={{ color: 'var(--label-secondary)' }}>
        {month ? <>Report for {monthFormat.format(new Date(month))}: <code>{month}</code></> : 'No month selected'}
      </Text>
    </div>
  );
}
