import { Icon } from '../Icon';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FC, ReactNode } from 'react';

import { MonthField, MonthFieldProps } from './MonthField';
import { MonthFieldCalendar, MonthFieldInput, MonthFieldInputProps, MonthFieldTrigger } from './components';
import { Popover, PopoverContent, PopoverTrigger } from '../Popover';
import { Label } from '../Label';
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
} from '../Calendar';
import { gregorianCalendar, createCalendarSystem } from '@vega-ui/i18n';
import { MonthPickerCell, MonthPickerLayout } from '../MonthPicker';
import { YearPickerCell, YearPickerScrollerLayout, YearPickerScrollerContent } from '../YearPicker';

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

const sizes: MonthFieldProps['size'][] = ['xs', 'sm', 'md', 'lg', 'xl'];
const states = [
  { label: 'default', invalid: false, disabled: false },
  { label: 'invalid', invalid: true, disabled: false },
  { label: 'disabled', invalid: false, disabled: true },
];

const MonthFieldParts: FC<MonthFieldInputProps> = (props) => (
  <>
    <MonthFieldInput {...props} />
    <Popover placement='bottom-end'>
      <PopoverTrigger asChild>
        <MonthFieldTrigger square aria-label='Open calendar'><Icon><CalendarIcon /></Icon></MonthFieldTrigger>
      </PopoverTrigger>
      <PopoverContent>
        <MonthFieldCalendar aria-label='Choose a month'>
          <CalendarHeader>
            <CalendarPrevButton square aria-label='Previous'><Icon><ChevronLeftIcon /></Icon></CalendarPrevButton>
            <CalendarHeading>
              <CalendarViewButton view='year'>
                <CalendarYearLabel />
              </CalendarViewButton>
            </CalendarHeading>
            <CalendarNextButton square aria-label='Next'><Icon><ChevronRightIcon /></Icon></CalendarNextButton>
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
  </>
);

const FormItem: FC<{ id: string; label: string; children: ReactNode }> = ({ id, label, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: 260 }}>
    <Label htmlFor={id}>{label}</Label>
    {children}
  </div>
);

const meta = {
  title: 'Form/Fields/MonthField',
  component: MonthField,
  subcomponents: {
    MonthFieldInput,
    MonthFieldCalendar,
    MonthFieldTrigger,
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
    readOnly: { control: 'boolean' },
  },
  args: {
    format: 'MM.yyyy',
  },
  render: (args) => (
    <FormItem id='month' label='Month'>
      <MonthField {...args}>
        <MonthFieldParts id='month' placeholder={args.format} />
      </MonthField>
    </FormItem>
  ),
} satisfies Meta<typeof MonthField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Matrix: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${states.length}, 260px)`, gap: 12, alignItems: 'center' }}>
      {sizes.map((size) => states.map((state) => (
        <MonthField key={`${size}-${state.label}`} {...args} size={size} disabled={state.disabled}>
          <MonthFieldParts aria-label={`${size} / ${state.label}`} aria-invalid={state.invalid} placeholder={args.format} />
        </MonthField>
      )))}
    </div>
  ),
};

export const CalendarSystems: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
      {calendarSystems.map(({ name, locale, calendar }) => (
        <FormItem key={name} id={name} label={`${name} (${locale})`}>
          <MonthField {...args} locale={locale} calendar={calendar}>
            <MonthFieldParts id={name} placeholder={args.format} />
          </MonthField>
        </FormItem>
      ))}
    </div>
  ),
};
