import {
  CalendarContent,
  CalendarHeader,
  CalendarHeading,
  CalendarMonth,
  CalendarMonths,
  CalendarMonthsGrid,
  CalendarNextButton,
  CalendarPrevButton,
  CalendarViewButton,
  CalendarYear,
  CalendarYearLabel,
  CalendarYears,
  CalendarYearsGrid,
  CalendarYearsScroller,
  CalendarYearsScrollerContent,
  HelperText,
  Icon,
  Label,
  MonthField,
  MonthFieldCalendar,
  MonthFieldInput,
  MonthFieldTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@vega-ui/react';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';

export default function TypedMonthWithACalendarPopover() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 280 }}>
      <Label htmlFor='billing-month'>Billing month</Label>
      <MonthField format='MM.yyyy' separator='.' defaultValue='2026-03-01'>
        <MonthFieldInput id='billing-month' placeholder='mm.yyyy' aria-describedby='billing-month-hint' />
        <Popover placement='bottom-end'>
          <PopoverTrigger asChild>
            <MonthFieldTrigger square aria-label='Choose billing month'><Icon><CalendarIcon /></Icon></MonthFieldTrigger>
          </PopoverTrigger>
          <PopoverContent>
            <MonthFieldCalendar aria-label='Choose billing month'>
              <CalendarHeader>
                <CalendarPrevButton square aria-label='Previous year'><Icon><ChevronLeftIcon /></Icon></CalendarPrevButton>
                <CalendarHeading>
                  <CalendarViewButton view='year'><CalendarYearLabel /></CalendarViewButton>
                </CalendarHeading>
                <CalendarNextButton square aria-label='Next year'><Icon><ChevronRightIcon /></Icon></CalendarNextButton>
              </CalendarHeader>
              <CalendarContent>
                <CalendarMonths>
                  <CalendarMonthsGrid>
                    <CalendarMonth />
                  </CalendarMonthsGrid>
                </CalendarMonths>
                <CalendarYears>
                  <CalendarYearsScroller>
                    <CalendarYearsScrollerContent>
                      <CalendarYearsGrid>
                        <CalendarYear />
                      </CalendarYearsGrid>
                    </CalendarYearsScrollerContent>
                  </CalendarYearsScroller>
                </CalendarYears>
              </CalendarContent>
            </MonthFieldCalendar>
          </PopoverContent>
        </Popover>
      </MonthField>
      <HelperText id='billing-month-hint'>Type the month as mm.yyyy or pick it.</HelperText>
    </div>
  );
}
