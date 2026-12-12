import { useState } from 'react';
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
  DateField,
  DateFieldCalendar,
  DateFieldInput,
  DateFieldTrigger,
  DayPickerCell,
  DayPickerScrollerContent,
  DayPickerScrollerLayout,
  HelperText,
  Icon,
  Label,
  MonthPickerCell,
  MonthPickerLayout,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Text,
  YearPickerCell,
  YearPickerScrollerContent,
  YearPickerScrollerLayout,
} from '@vega-ui/react';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';

const FIRST_DAY = '2026-01-10';
const LAST_DAY = '2026-12-31';

export default function OverflowingAndOutOfRangeDates() {
  const [startDate, setStartDate] = useState('');
  const outOfRange = startDate !== '' && (startDate < FIRST_DAY || startDate > LAST_DAY);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 280 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor='campaign-start'>Campaign start</Label>
        <DateField
          format='dd.MM.yyyy'
          min={FIRST_DAY}
          max={LAST_DAY}
         
          value={startDate}
          onChangeValue={setStartDate}
        >
          <DateFieldInput id='campaign-start' placeholder='dd.mm.yyyy' aria-invalid={outOfRange} aria-describedby='campaign-start-hint' />
          <Popover placement='bottom-end'>
            <PopoverTrigger asChild>
              <DateFieldTrigger square aria-label='Choose campaign start'><Icon><CalendarIcon /></Icon></DateFieldTrigger>
            </PopoverTrigger>
            <PopoverContent>
              <DateFieldCalendar aria-label='Choose campaign start'>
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
              </DateFieldCalendar>
            </PopoverContent>
          </Popover>
        </DateField>
        <HelperText id='campaign-start-hint' invalid={outOfRange}>
          {outOfRange ? 'The campaign starts between 10.01.2026 and 31.12.2026.' : 'Between 10.01.2026 and 31.12.2026. Try 31.02.2026 or 05.01.2026.'}
        </HelperText>
      </div>
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
        Value: {startDate ? <code>{startDate}</code> : 'no complete date'}
      </Text>
    </div>
  );
}
