import { Icon } from '../Icon';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FC, ReactNode, useId } from 'react';

import { DateTimeField, DateTimeFieldProps } from './DateTimeField';
import { DateTimeFieldCalendar, DateTimeFieldColumn, DateTimeFieldInput, DateTimeFieldInputProps, DateTimeFieldTime, DateTimeFieldTrigger } from './components';
import { Text } from '../Text';
import { useTextFieldContext } from '../TextField/contexts';
import { Button } from '../Button';
import { TimeFieldOption } from '../TimeField';
import { WheelPicker, WheelPickerFace } from '../WheelPicker';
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
const sizes: DateTimeFieldProps['size'][] = ['xs', 'sm', 'md', 'lg', 'xl'];
const states = [
  { label: 'default', invalid: false, disabled: false },
  { label: 'invalid', invalid: true, disabled: false },
  { label: 'disabled', invalid: false, disabled: true },
];

const DateTimeFieldParts: FC<DateTimeFieldInputProps & { seconds?: boolean }> = ({ seconds, ...props }) => {
  const { size } = useTextFieldContext()
  const timeLabelId = useId()
  const timeButtonId = useId()

  return (
    <>
      <DateTimeFieldInput {...props} />
      <Popover placement='bottom-end'>
        <PopoverTrigger asChild>
          <DateTimeFieldTrigger square aria-label='Pick a date and time'><Icon><CalendarIcon /></Icon></DateTimeFieldTrigger>
        </PopoverTrigger>
        <PopoverContent role='dialog' aria-label='Pick a date and time'>
          <DateTimeFieldCalendar>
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
          </DateTimeFieldCalendar>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-4)', padding: '0 var(--spacing-6) var(--spacing-6)' }}>
            <Text id={timeLabelId}>Time</Text>
            <Popover placement='top-end'>
              <PopoverTrigger asChild>
                <Button id={timeButtonId} aria-labelledby={`${timeLabelId} ${timeButtonId}`} aria-haspopup='dialog' size={size} variant='secondary' appearance='ghost'>
                  <DateTimeFieldTime placeholder='--:--' />
                </Button>
              </PopoverTrigger>
              <PopoverContent role='dialog' aria-label='Pick a time' style={{ padding: 'var(--spacing-6)' }}>
                <WheelPicker aria-label='Time'>
                  <DateTimeFieldColumn unit='hour' aria-label='Hours' autoFocus><TimeFieldOption><WheelPickerFace /></TimeFieldOption></DateTimeFieldColumn>
                  <span aria-hidden='true' style={{ alignSelf: 'center' }}>:</span>
                  <DateTimeFieldColumn unit='minute' aria-label='Minutes'><TimeFieldOption><WheelPickerFace /></TimeFieldOption></DateTimeFieldColumn>
                  {seconds && <span aria-hidden='true' style={{ alignSelf: 'center' }}>:</span>}
                  {seconds && <DateTimeFieldColumn unit='second' aria-label='Seconds'><TimeFieldOption><WheelPickerFace /></TimeFieldOption></DateTimeFieldColumn>}
                </WheelPicker>
              </PopoverContent>
            </Popover>
          </div>
        </PopoverContent>
      </Popover>
    </>
  )
}

const FormItem: FC<{ id: string; label: string; children: ReactNode }> = ({ id, label, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: 280 }}>
    <Label htmlFor={id}>{label}</Label>
    {children}
  </div>
);

const meta = {
  title: 'Form/Fields/DateTimeField',
  component: DateTimeField,
  subcomponents: {
    DateTimeFieldInput,
    DateTimeFieldCalendar,
    DateTimeFieldTrigger,
  },
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'radio', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    format: { control: 'text' },
    step: { control: 'number' },
    min: { control: 'text' },
    max: { control: 'text' },
    locale: { control: 'text' },
    calendar: { control: 'select', options: Object.keys(calendars), mapping: calendars },
    disabled: { control: 'boolean' },
  },
  args: {
    format: `${getDateFormat(gregorianCalendar)}, HH:mm`,
  },
  render: (args) => (
    <FormItem id='date-time' label='Date and time'>
      <DateTimeField {...args}>
        <DateTimeFieldParts seconds={args.format.includes('ss')} id='date-time' placeholder={args.format.toUpperCase()} />
      </DateTimeField>
    </FormItem>
  ),
} satisfies Meta<typeof DateTimeField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Matrix: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${states.length}, 280px)`, gap: 12, alignItems: 'center' }}>
      {sizes.map((size) => states.map((state) => (
        <DateTimeField key={`${size}-${state.label}`} {...args} size={size} disabled={state.disabled}>
          <DateTimeFieldParts seconds={args.format.includes('ss')} aria-label={`${size} / ${state.label}`} aria-invalid={state.invalid} placeholder={args.format.toUpperCase()} />
        </DateTimeField>
      )))}
    </div>
  ),
};

export const Locales: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
      {locales.map((locale) => (
        <FormItem key={locale} id={locale} label={locale}>
          <DateTimeField {...args} locale={locale} format={`${getDateFormat(gregorianCalendar, locale)}, HH:mm`}>
            <DateTimeFieldParts id={locale} placeholder={`${getDateFormat(gregorianCalendar, locale)}, HH:mm`.toUpperCase()} />
          </DateTimeField>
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
          <DateTimeField {...args} locale={locale} calendar={calendar} format={`${getDateFormat(calendar, locale)}, HH:mm`}>
            <DateTimeFieldParts id={name} placeholder={`${getDateFormat(calendar, locale)}, HH:mm`.toUpperCase()} />
          </DateTimeField>
        </FormItem>
      ))}
    </div>
  ),
};
