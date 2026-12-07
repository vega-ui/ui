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
  Icon,
  Label,
  MonthField,
  MonthFieldCalendar,
  MonthFieldInput,
  MonthFieldTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  type MonthFieldProps,
} from '@vega-ui/react';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';
import { useId } from 'react';

interface MyMonthFieldProps extends MonthFieldProps {
  name?: string
  placeholder?: string
  calendarLabel: string
  previousLabel: string
  nextLabel: string
}

export function MyMonthField({ id, name, placeholder, calendarLabel, previousLabel, nextLabel, ...props }: MyMonthFieldProps) {
  return (
    <MonthField {...props}>
      <MonthFieldInput id={id} name={name} placeholder={placeholder} />
      <Popover placement='bottom-end'>
        <PopoverTrigger asChild>
          <MonthFieldTrigger square aria-label={calendarLabel}><Icon><CalendarIcon /></Icon></MonthFieldTrigger>
        </PopoverTrigger>
        <PopoverContent>
          <MonthFieldCalendar aria-label={calendarLabel}>
            <CalendarHeader>
              <CalendarPrevButton square aria-label={previousLabel}><Icon><ChevronLeftIcon /></Icon></CalendarPrevButton>
              <CalendarHeading>
                <CalendarViewButton view='year'><CalendarYearLabel /></CalendarViewButton>
              </CalendarHeading>
              <CalendarNextButton square aria-label={nextLabel}><Icon><ChevronRightIcon /></Icon></CalendarNextButton>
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
  );
}

export default function Recipe() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 280 }}>
      <Label htmlFor={id}>Start month</Label>
      <MyMonthField
        id={id}
        name='start'
        format='MM.yyyy'
        separator='.'
        placeholder='mm.yyyy'
        calendarLabel='Choose start month'
        previousLabel='Previous year'
        nextLabel='Next year'
      />
    </div>
  );
}
