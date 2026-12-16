import type { Meta, StoryObj } from '@storybook/react-vite';
import { DayPicker, DayPickerProps } from './DayPicker';
import {
  DayPickerCell,
  DayPickerItem,
  DayPickerLayout,
  DayPickerRow,
  DayPickerRowGroup,
  DayPickerScroller,
  DayPickerScrollerContent,
  DayPickerScrollerLayout,
} from './components';
import { Text } from '../Text';
import { gregorianCalendar, createCalendarSystem } from '@vega-ui/i18n';
import { formatISODate, getCurrentDate, getNextDate, parseISODate } from '@vega-ui/utils';

const meta = {
  title: 'Data/DayPicker',
  component: DayPicker,
  subcomponents: {
    DayPickerRow,
    DayPickerItem,
    DayPickerLayout,
    DayPickerRowGroup,
    DayPickerScroller,
    DayPickerScrollerLayout,
    DayPickerScrollerContent,
    DayPickerCell,
  },
  parameters: { layout: 'centered', localeArg: true },
  tags: ['autodocs'],
  argTypes: {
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
  },
  args: {
    'aria-label': 'Days',
    children: <DayPickerLayout><DayPickerCell /></DayPickerLayout>,
  },
} satisfies Meta<typeof DayPicker>;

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

const sizes: DayPickerProps['size'][] = ['sm', 'md', 'lg'];
const variants: DayPickerProps['variant'][] = ['primary', 'secondary'];
const locales = ['en-US', 'de-DE', 'ja-JP', 'ar-EG'];

const calendarSystems = [
  { name: 'Gregorian', locale: 'en-US', calendar: gregorianCalendar },
  { name: 'Persian', locale: 'fa-IR', calendar: createCalendarSystem('persian') },
  { name: 'Hebrew', locale: 'he-IL', calendar: createCalendarSystem('hebrew') },
  { name: 'Buddhist', locale: 'th-TH', calendar: createCalendarSystem('buddhist') },
  { name: 'Islamic', locale: 'ar-SA', calendar: createCalendarSystem('islamic-umalqura') },
];

export const Playground: Story = {};

export const Matrix: Story = {
  render: () => (
    <div style={grid}>
      {variants.map((variant) => sizes.map((size) => (
        <div key={`${variant}-${size}`} style={cell}>
          <Text textStyle='body-sm'>{`${variant} / ${size}`}</Text>
          <DayPicker aria-label='Days' variant={variant} size={size} defaultValue={today}>
            <DayPickerLayout>
              <DayPickerCell />
            </DayPickerLayout>
          </DayPicker>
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
        <DayPicker aria-label='Days' selection='single' defaultValue={today}>
          <DayPickerLayout>
            <DayPickerCell />
          </DayPickerLayout>
        </DayPicker>
      </div>
      <div style={cell}>
        <Text textStyle='body-sm'>multiple</Text>
        <DayPicker aria-label='Days' selection='multiple' defaultValue={[shift(-3), today, shift(3)]}>
          <DayPickerLayout>
            <DayPickerCell />
          </DayPickerLayout>
        </DayPicker>
      </div>
      <div style={cell}>
        <Text textStyle='body-sm'>range</Text>
        <DayPicker aria-label='Days' selection='range' defaultValue={[shift(-2), shift(4)]}>
          <DayPickerLayout>
            <DayPickerCell />
          </DayPickerLayout>
        </DayPicker>
      </div>
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div style={grid}>
      <div style={cell}>
        <Text textStyle='body-sm'>from / to</Text>
        <DayPicker aria-label='Days' selection='range' min={today} max={shift(14)}>
          <DayPickerLayout>
            <DayPickerCell />
          </DayPickerLayout>
        </DayPicker>
      </div>
      <div style={cell}>
        <Text textStyle='body-sm'>disabled</Text>
        <DayPicker aria-label='Days' selection='multiple' disabledDates={isWeekend}>
          <DayPickerLayout>
            <DayPickerCell />
          </DayPickerLayout>
        </DayPicker>
      </div>
      <div style={cell}>
        <Text textStyle='body-sm'>range into the next month</Text>
        <DayPicker aria-label='Days' selection='range' defaultFocusedDate='2026-03-15' defaultValue={['2026-03-25', '2026-04-05']}>
          <DayPickerLayout>
            <DayPickerCell />
          </DayPickerLayout>
        </DayPicker>
      </div>
      <div style={cell}>
        <Text textStyle='body-sm'>days of other months</Text>
        <DayPicker aria-label='Days' selection='range' defaultFocusedDate='2026-03-15' defaultValue={['2026-03-25', '2026-04-05']}>
          <DayPickerLayout includeOverflowDays>
            <DayPickerCell />
          </DayPickerLayout>
        </DayPicker>
      </div>
    </div>
  ),
};

export const Swipable: Story = {
  args: {
    selection: 'range',
    children: (
      <DayPickerScroller>
        <DayPickerScrollerContent>
          <DayPickerScrollerLayout>
            <DayPickerCell />
          </DayPickerScrollerLayout>
        </DayPickerScrollerContent>
      </DayPickerScroller>
    ),
  },
};

export const Locales: Story = {
  render: () => (
    <div style={grid}>
      {locales.map((locale) => (
        <div key={locale} style={cell}>
          <Text textStyle='body-sm'>{locale}</Text>
          <DayPicker aria-label='Days' locale={locale} defaultValue={today}>
            <DayPickerLayout>
              <DayPickerCell />
            </DayPickerLayout>
          </DayPicker>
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
          <DayPicker aria-label='Days' calendar={calendar} locale={locale} defaultValue={today}>
            <DayPickerLayout>
              <DayPickerCell />
            </DayPickerLayout>
          </DayPicker>
        </div>
      ))}
    </div>
  ),
};
