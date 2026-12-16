import { Icon } from '../Icon';
import { ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FC } from 'react';
import { Calendar, CalendarProps } from './Calendar';
import {
  CalendarContent,
  CalendarDays,
  CalendarHeader,
  CalendarHeading,
  CalendarMonthLabel,
  CalendarMonthLabelProps,
  CalendarMonths,
  CalendarNextButton,
  CalendarPrevButton,
  CalendarViewButton,
  CalendarWeekdays,
  CalendarWeekday,
  CalendarWeekdaysProps,
  CalendarDaysScroller,
  CalendarYearLabel,
  CalendarYearLabelProps,
  CalendarYears,
  CalendarYearsScroller,
} from './components';
import { Text } from '../Text';
import { gregorianCalendar, createCalendarSystem } from '@vega-ui/i18n';
import { formatISODate, getCurrentDate, getNextDate, parseISODate } from '@vega-ui/utils';
import { DayPickerCell, DayPickerScrollerLayout, DayPickerScrollerContent, type DayPickerScrollerLayoutProps } from '../DayPicker';
import { MonthPickerCell, MonthPickerLayout, type MonthPickerLayoutProps } from '../MonthPicker';
import { YearPickerCell, YearPickerScrollerContent, YearPickerScrollerLayout, type YearPickerScrollerLayoutProps } from '../YearPicker';

interface CalendarPartsProps {
  monthLabel?: CalendarMonthLabelProps['format'];
  yearLabel?: CalendarYearLabelProps['format'];
  weekday?: CalendarWeekdaysProps['format'];
  day?: DayPickerScrollerLayoutProps['format'];
  includeOverflowDays?: boolean;
  monthCols?: MonthPickerLayoutProps['cols'];
  month?: MonthPickerLayoutProps['format'];
  year?: YearPickerScrollerLayoutProps['format'];
}

const CalendarParts: FC<CalendarPartsProps> = ({ monthLabel, yearLabel, weekday = 'short', day, includeOverflowDays, monthCols, month, year }) => (
  <>
    <CalendarHeader>
      <CalendarPrevButton square aria-label='Previous'><Icon><ChevronLeftIcon /></Icon></CalendarPrevButton>
      <CalendarHeading>
        <CalendarViewButton view='month'>
          <CalendarMonthLabel format={monthLabel} />
        </CalendarViewButton>
        <CalendarViewButton view='year'>
          <CalendarYearLabel format={yearLabel} />
        </CalendarViewButton>
      </CalendarHeading>
      <CalendarNextButton square aria-label='Next'><Icon><ChevronRightIcon /></Icon></CalendarNextButton>
    </CalendarHeader>
    <CalendarContent>
      <CalendarDays>
        <CalendarWeekdays format={weekday}>
          <CalendarWeekday />
        </CalendarWeekdays>
        <CalendarDaysScroller>
          <DayPickerScrollerContent>
            <DayPickerScrollerLayout format={day} includeOverflowDays={includeOverflowDays}>
              <DayPickerCell />
            </DayPickerScrollerLayout>
          </DayPickerScrollerContent>
        </CalendarDaysScroller>
      </CalendarDays>
      <CalendarMonths>
        <MonthPickerLayout cols={monthCols} format={month}>
          <MonthPickerCell />
        </MonthPickerLayout>
      </CalendarMonths>
      <CalendarYears>
        <CalendarYearsScroller>
          <YearPickerScrollerContent>
            <YearPickerScrollerLayout format={year}>
              <YearPickerCell />
            </YearPickerScrollerLayout>
          </YearPickerScrollerContent>
        </CalendarYearsScroller>
      </CalendarYears>
    </CalendarContent>
  </>
);

const meta = {
  title: 'Data/Calendar',
  component: Calendar,
  subcomponents: {
    CalendarHeader,
    CalendarPrevButton,
    CalendarNextButton,
    CalendarViewButton,
    CalendarMonthLabel,
    CalendarYearLabel,
    CalendarContent,
    CalendarDays,
    CalendarWeekdays,
    CalendarWeekday,
    CalendarMonths,
    CalendarYears,
  },
  parameters: { layout: 'centered', localeArg: true },
  tags: ['autodocs'],
  argTypes: {
    locale: {
      control: 'select',
      options: ['en-US', 'de-DE', 'ja-JP', 'ar-EG', 'he-IL'],
    },
    variant: {
      control: 'radio',
      options: ['primary', 'secondary'],
    },
    size: {
      control: 'radio',
      options: ['sm', 'md', 'lg'],
    },
    selection: {
      control: 'radio',
      options: ['single', 'multiple', 'range'],
    },
    defaultView: {
      control: 'radio',
      options: ['day', 'month', 'year'],
    },
    defaultFocusedDate: {
      control: 'text',
    },
    min: {
      control: 'text',
    },
    max: {
      control: 'text',
    },
    disabled: {
      control: 'boolean',
    },
  },
  args: {
    children: <CalendarParts />,
  },
} satisfies Meta<typeof Calendar>;

export default meta;
type Story = StoryObj<typeof meta>;

const today = formatISODate(getCurrentDate());
const shift = (days: number) => formatISODate(getNextDate(getCurrentDate(), days));
const isWeekend = (date: string) => {
  const weekday = parseISODate(date)?.getDay();

  return weekday === 0 || weekday === 6;
};

const grid = { display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start' } as const;
const cell = { display: 'flex', flexDirection: 'column', gap: 8 } as const;

const sizes: CalendarProps['size'][] = ['sm', 'md', 'lg'];
const variants: CalendarProps['variant'][] = ['primary', 'secondary'];
const locales = ['en-US', 'de-DE', 'ja-JP', 'ar-EG'];

const calendarSystems = [
  { name: 'Gregorian', locale: 'en-US', calendar: gregorianCalendar },
  { name: 'Persian', locale: 'fa-IR', calendar: createCalendarSystem('persian') },
  { name: 'Hebrew', locale: 'he-IL', calendar: createCalendarSystem('hebrew') },
  { name: 'Buddhist', locale: 'th-TH', calendar: createCalendarSystem('buddhist') },
  { name: 'Islamic', locale: 'ar-SA', calendar: createCalendarSystem('islamic-umalqura') },
];

const formats: { caption: string; view?: CalendarProps['defaultView']; parts: CalendarPartsProps }[] = [
  { caption: 'overflow days', parts: { includeOverflowDays: true } },
  { caption: 'month short, year numeric, weekday short, day numeric', parts: { monthLabel: 'short', yearLabel: 'numeric', weekday: 'short', day: 'numeric' } },
  { caption: 'month narrow, year 2-digit, weekday narrow, day 2-digit', parts: { monthLabel: 'narrow', yearLabel: '2-digit', weekday: 'narrow', day: '2-digit' } },
  { caption: 'month view, 4 columns, short', view: 'month', parts: { monthCols: 4, month: 'short' } },
  { caption: 'year view, 2-digit', view: 'year', parts: { year: '2-digit' } },
];

export const Playground: Story = {};

export const Matrix: Story = {
  render: () => (
    <div style={grid}>
      {variants.map((variant) => sizes.map((size) => (
        <div key={`${variant}-${size}`} style={cell}>
          <Text textStyle='body-sm'>{`${variant} / ${size}`}</Text>
          <Calendar variant={variant} size={size} defaultValue={today}>
            <CalendarParts />
          </Calendar>
        </div>
      )))}
    </div>
  ),
};

export const SelectionModes: Story = {
  render: () => (
    <div style={grid}>
      <div style={cell}>
        <Text textStyle='body-sm'>single</Text>
        <Calendar selection='single' defaultValue={today}>
          <CalendarParts />
        </Calendar>
      </div>
      <div style={cell}>
        <Text textStyle='body-sm'>multiple</Text>
        <Calendar selection='multiple' defaultValue={[shift(-3), today, shift(3)]}>
          <CalendarParts />
        </Calendar>
      </div>
      <div style={cell}>
        <Text textStyle='body-sm'>range</Text>
        <Calendar selection='range' defaultValue={[shift(-2), shift(4)]}>
          <CalendarParts />
        </Calendar>
      </div>
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div style={grid}>
      <div style={cell}>
        <Text textStyle='body-sm'>min / max</Text>
        <Calendar min={shift(-7)} max={shift(30)}>
          <CalendarParts />
        </Calendar>
      </div>
      <div style={cell}>
        <Text textStyle='body-sm'>disabledDates</Text>
        <Calendar disabledDates={isWeekend}>
          <CalendarParts />
        </Calendar>
      </div>
      <div style={cell}>
        <Text textStyle='body-sm'>disabled</Text>
        <Calendar disabled defaultValue={today}>
          <CalendarParts />
        </Calendar>
      </div>
    </div>
  ),
};

export const Formats: Story = {
  render: () => (
    <div style={grid}>
      {formats.map(({ caption, view, parts }) => (
        <div key={caption} style={cell}>
          <Text textStyle='body-sm'>{caption}</Text>
          <Calendar defaultView={view}>
            <CalendarParts {...parts} />
          </Calendar>
        </div>
      ))}
    </div>
  ),
};

export const Locales: Story = {
  render: () => (
    <div style={grid}>
      {locales.map((locale) => (
        <div key={locale} style={cell}>
          <Text textStyle='body-sm'>{locale}</Text>
          <Calendar locale={locale} defaultValue={today}>
            <CalendarParts />
          </Calendar>
        </div>
      ))}
    </div>
  ),
};

export const CalendarSystems: Story = {
  render: () => (
    <div style={grid}>
      {calendarSystems.map(({ name, locale, calendar }) => (
        <div key={name} style={cell}>
          <Text textStyle='body-sm'>{`${name} / ${locale}`}</Text>
          <Calendar locale={locale} calendar={calendar} defaultValue={today}>
            <CalendarParts weekday='narrow' />
          </Calendar>
        </div>
      ))}
    </div>
  ),
};
