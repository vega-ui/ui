import { Icon } from '../Icon';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FC, ReactNode } from 'react';

import { DateField, DateFieldProps } from './DateField';
import { DateFieldCalendar, DateFieldInput, DateFieldInputProps, DateFieldTrigger } from './components';
import { Popover, PopoverContent, PopoverTrigger } from '../Popover';
import { Label } from '../Label';
import {
  CalendarContent,
  CalendarDays,
  CalendarHeader,
  CalendarMonthLabel,
  CalendarMonths,
  CalendarNextButton,
  CalendarPrevButton,
  CalendarViewButton,
  CalendarHeading,
  CalendarWeekdays,
  CalendarWeekday,
  CalendarDaysScroller,
  CalendarYearLabel,
  CalendarYears,
  CalendarYearsScroller,
} from '../Calendar';
import { gregorianCalendar, createCalendarSystem, getDateFormat } from '@vega-ui/i18n';
import { MonthPickerCell, MonthPickerLayout } from '../MonthPicker';
import { DayPickerCell, DayPickerScrollerLayout, DayPickerScrollerContent } from '../DayPicker';
import { YearPickerCell, YearPickerScrollerContent, YearPickerScrollerLayout } from '../YearPicker';

const calendars = {
  gregorian: gregorianCalendar,
  persian: createCalendarSystem('persian'),
  hebrew: createCalendarSystem('hebrew'),
  buddhist: createCalendarSystem('buddhist'),
  'islamic-umalqura': createCalendarSystem('islamic-umalqura'),
};

const calendarSystems = [
  { name: 'Gregorian', locale: 'en-US', calendar: calendars.gregorian },
  { name: 'Persian', locale: 'fa-IR', calendar: calendars.persian },
  { name: 'Hebrew', locale: 'he-IL', calendar: calendars.hebrew },
  { name: 'Buddhist', locale: 'th-TH', calendar: calendars.buddhist },
  { name: 'Islamic', locale: 'ar-SA', calendar: calendars['islamic-umalqura'] },
];

const locales = ['en-US', 'de-DE', 'ja-JP', 'fr-FR'];
const sizes: DateFieldProps['size'][] = ['xs', 'sm', 'md', 'lg', 'xl'];
const states = [
  { label: 'default', invalid: false, disabled: false },
  { label: 'invalid', invalid: true, disabled: false },
  { label: 'disabled', invalid: false, disabled: true },
];

const DateFieldParts: FC<DateFieldInputProps> = (props) => (
  <>
    <DateFieldInput {...props} />
    <Popover placement='bottom-end'>
      <PopoverTrigger asChild>
        <DateFieldTrigger square aria-label='Open calendar'><Icon><CalendarIcon /></Icon></DateFieldTrigger>
      </PopoverTrigger>
      <PopoverContent>
        <DateFieldCalendar>
          <CalendarHeader>
            <CalendarPrevButton square aria-label='Previous'><Icon><ChevronLeftIcon /></Icon></CalendarPrevButton>
            <CalendarHeading>
              <CalendarViewButton view='month'>
                <CalendarMonthLabel />
              </CalendarViewButton>
              <CalendarViewButton view='year'>
                <CalendarYearLabel />
              </CalendarViewButton>
            </CalendarHeading>
            <CalendarNextButton square aria-label='Next'><Icon><ChevronRightIcon /></Icon></CalendarNextButton>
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
  </>
);

const FormItem: FC<{ id: string; label: string; children: ReactNode }> = ({ id, label, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: 260 }}>
    <Label htmlFor={id}>{label}</Label>
    {children}
  </div>
);

const meta = {
  title: 'Form/Fields/DateField',
  component: DateField,
  subcomponents: {
    DateFieldInput,
    DateFieldCalendar,
    DateFieldTrigger,
  },
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'radio', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    format: { control: 'text' },
    min: { control: 'text' },
    max: { control: 'text' },
    locale: { control: 'text' },
    calendar: { control: 'select', options: Object.keys(calendars), mapping: calendars },
    disabled: { control: 'boolean' },
  },
  args: {
    format: getDateFormat(gregorianCalendar),
  },
  render: (args) => (
    <FormItem id='date' label='Date'>
      <DateField {...args}>
        <DateFieldParts id='date' placeholder={args.format.toUpperCase()} />
      </DateField>
    </FormItem>
  ),
} satisfies Meta<typeof DateField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Matrix: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${states.length}, 260px)`, gap: 12, alignItems: 'center' }}>
      {sizes.map((size) => states.map((state) => (
        <DateField key={`${size}-${state.label}`} {...args} size={size} disabled={state.disabled}>
          <DateFieldParts aria-label={`${size} / ${state.label}`} aria-invalid={state.invalid} placeholder={args.format.toUpperCase()} />
        </DateField>
      )))}
    </div>
  ),
};

export const Locales: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
      {locales.map((locale) => (
        <FormItem key={locale} id={locale} label={locale}>
          <DateField {...args} locale={locale} format={getDateFormat(gregorianCalendar, locale)}>
            <DateFieldParts id={locale} placeholder={getDateFormat(gregorianCalendar, locale).toUpperCase()} />
          </DateField>
        </FormItem>
      ))}
    </div>
  ),
};

export const CalendarSystems: Story = {
  name: 'Calendar systems',
  render: (args) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
      {calendarSystems.map(({ name, locale, calendar }) => (
        <FormItem key={name} id={name} label={`${name} (${locale})`}>
          <DateField {...args} locale={locale} calendar={calendar} format={getDateFormat(calendar, locale)}>
            <DateFieldParts id={name} placeholder={getDateFormat(calendar, locale).toUpperCase()} />
          </DateField>
        </FormItem>
      ))}
    </div>
  ),
};
