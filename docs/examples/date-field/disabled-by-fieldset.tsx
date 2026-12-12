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
  Checkbox,
  CheckboxCheckedIcon,
  CheckboxIndeterminateIcon,
  CheckboxIndicator,
  CheckboxInput,
  DateField,
  DateFieldCalendar,
  DateFieldInput,
  DateFieldTrigger,
  DayPickerCell,
  DayPickerScrollerContent,
  DayPickerScrollerLayout,
  Fieldset,
  FieldsetLegend,
  Icon,
  Label,
  MonthPickerCell,
  MonthPickerLayout,
  Popover,
  PopoverContent,
  PopoverTrigger,
  YearPickerCell,
  YearPickerScrollerContent,
  YearPickerScrollerLayout,
} from '@vega-ui/react';
import { CalendarIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, MinusIcon } from '@vega-ui/icons';

export default function DisabledByFieldset() {
  const [asap, setAsap] = useState(true);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-12)', width: '100%', maxWidth: 300 }}>
      <Checkbox>
        <CheckboxInput checked={asap} onChange={(event) => setAsap(event.currentTarget.checked)} />
        <CheckboxIndicator>
          <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
          <CheckboxIndeterminateIcon><MinusIcon strokeWidth={4} /></CheckboxIndeterminateIcon>
        </CheckboxIndicator>
        Ship as soon as possible
      </Checkbox>
      <Fieldset disabled={asap} style={{ display: 'grid', gap: 'var(--spacing-8)' }}>
        <FieldsetLegend>Scheduled shipping</FieldsetLegend>
        <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
          <Label htmlFor='ship-on'>Ship on</Label>
          <DateField format='dd.MM.yyyy'>
            <DateFieldInput name='shipOn' id='ship-on' placeholder='dd.mm.yyyy' />
            <Popover placement='bottom-end'>
              <PopoverTrigger asChild>
                <DateFieldTrigger square aria-label='Choose shipping date'><Icon><CalendarIcon /></Icon></DateFieldTrigger>
              </PopoverTrigger>
              <PopoverContent>
                <DateFieldCalendar aria-label='Choose shipping date'>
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
        </div>
      </Fieldset>
    </div>
  );
}
