import { useState } from 'react';
import { createCalendarSystem } from '@vega-ui/i18n';
import {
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
  Label,
  MonthField,
  MonthFieldCalendar,
  MonthFieldInput,
  MonthFieldTrigger,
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

const persianCalendar = createCalendarSystem('persian');

export default function MonthFieldInANonGregorianCalendar() {
  const [month, setMonth] = useState('2026-03-21');

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 280 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor='persian-month'>ماه گزارش</Label>
        <MonthField
          format='yyyy/MM'
          calendar={persianCalendar}
          locale='fa-IR'
          value={month}
          onChangeValue={setMonth}
        >
          <MonthFieldInput id='persian-month' placeholder='yyyy/mm' />
          <Popover placement='bottom-end'>
            <PopoverTrigger asChild>
              <MonthFieldTrigger square aria-label='انتخاب ماه'><Icon><CalendarIcon /></Icon></MonthFieldTrigger>
            </PopoverTrigger>
            <PopoverContent>
              <MonthFieldCalendar aria-label='انتخاب ماه'>
                <CalendarHeader>
                  <CalendarPrevButton square aria-label='سال قبل'><Icon><ChevronLeftIcon /></Icon></CalendarPrevButton>
                  <CalendarHeading>
                    <CalendarViewButton view='year'><CalendarYearLabel /></CalendarViewButton>
                  </CalendarHeading>
                  <CalendarNextButton square aria-label='سال بعد'><Icon><ChevronRightIcon /></Icon></CalendarNextButton>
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
              </MonthFieldCalendar>
            </PopoverContent>
          </Popover>
        </MonthField>
      </div>
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
        Stored value: {month ? <code>{month}</code> : 'no complete month'}
      </Text>
    </div>
  );
}
