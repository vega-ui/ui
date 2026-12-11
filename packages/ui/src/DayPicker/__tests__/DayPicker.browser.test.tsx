import { ComponentProps, FC } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, type RenderResult } from '@testing-library/react';
import { page, userEvent } from 'vitest/browser';

import { DayPicker } from '../DayPicker';
import { DayPickerCell, DayPickerLayout, DayPickerScroller, DayPickerScrollerContent, DayPickerScrollerLayout } from '../components';
import { formatISODate, getCurrentDate } from '@vega-ui/utils';
import { useDayPickerCellContext, useDayPickerContext } from '../contexts';
import { createCalendarSystem, formatCalendarDate, gregorianCalendar } from '@vega-ui/i18n';

afterEach(cleanup);

const MONTH = '2024-01-15';
const ROWS = 6;

const MONTH_A = '2025-07-20';
const MONTH_A_START = '2025-07-01';

const TESTID_CTX_MONTH = 'ctx-month';

const PeriodContext: FC = () => {
  const { month } = useDayPickerContext();
  
  return <div data-testid={TESTID_CTX_MONTH}>{month}</div>;
};

const LabeledCell: FC = () => {
  const { date } = useDayPickerCellContext();
  const { locale, calendar } = useDayPickerContext();
  
  if (date === undefined) return <DayPickerCell />;
  
  return <DayPickerCell aria-label={formatCalendarDate(calendar, date, locale, { dateStyle: 'full' })} />;
};

const DayPickerTest = (props?: Partial<ComponentProps<typeof DayPicker>>) => (
  <DayPicker {...props}>
    <PeriodContext />
    <DayPickerLayout
      month={MONTH}
      rows={ROWS}
      includeOverflowDays>
      <LabeledCell />
    </DayPickerLayout>
  </DayPicker>
);

const getCells = (r: RenderResult) => r.getAllByRole('gridcell') as HTMLDivElement[];

const queryFirstDisabledCell = (r: RenderResult) =>
  getCells(r).find((el) => el.getAttribute('aria-disabled') === 'true');

const getFirstInteractiveCell = (r: RenderResult) =>
  getCells(r).find(
    (el) => el.textContent?.trim() && el.getAttribute('aria-disabled') !== 'true'
  ) as HTMLDivElement;

const getDay = (r: RenderResult, day: string, locale = 'en-US') =>
  page.elementLocator(r.container).getByRole('gridcell', { name: formatCalendarDate(gregorianCalendar, day, locale, { dateStyle: 'full' }), exact: true });

const getCtxMonth = (r: RenderResult) => r.getByTestId(TESTID_CTX_MONTH);

describe('DayPicker', () => {
  describe('Critical User Paths', () => {
    describe('default', () => {
      let r: RenderResult;
      
      beforeEach(() => {
        r = render(<DayPickerTest />);
      });
      
      it('click selects an interactive day cell', async () => {
        const cell = getFirstInteractiveCell(r);
        
        await expect.element(cell).toHaveAttribute('aria-selected', 'false');
        await userEvent.click(cell);
        await expect.element(cell).toHaveAttribute('aria-selected', 'true');
      });
      
      it('marks the days of other months with data-outside-month and the empty cells with data-empty, neither as disabled', async () => {
        await expect.element(getDay(r, '2024-02-01')).toHaveAttribute('data-outside-month');
        await expect.element(getDay(r, '2024-01-31')).not.toHaveAttribute('data-outside-month');
        expect(queryFirstDisabledCell(r)).toBeUndefined();

        r.rerender(
          <DayPicker>
            <DayPickerLayout month={MONTH}>
              <DayPickerCell />
            </DayPickerLayout>
          </DayPicker>
        );
        const empty = getCells(r).find((cell) => cell.hasAttribute('data-empty'));

        expect(empty?.textContent).toBe('');
        expect(empty?.hasAttribute('aria-disabled')).toBe(false);
      });
    });

    describe('days of other months', () => {
      it('selects a day of the next month by a click, then shows its month with the focus on it', async () => {
        const onChangeValue = vi.fn();
        const r = render(
          <DayPicker defaultFocusedDate='2024-01-15' onChangeValue={onChangeValue}>
            <PeriodContext />
            <DayPickerLayout includeOverflowDays>
              <LabeledCell />
            </DayPickerLayout>
          </DayPicker>
        );

        await userEvent.click(getDay(r, '2024-02-01'));

        expect(onChangeValue).toHaveBeenLastCalledWith('2024-02-01');
        await expect.element(getCtxMonth(r)).toHaveTextContent('2024-02-01');
        await expect.element(getDay(r, '2024-02-01')).toHaveFocus();
        await expect.element(getDay(r, '2024-02-01')).not.toHaveAttribute('data-outside-month');
        await expect.element(getDay(r, '2024-02-01')).toHaveAttribute('tabindex', '0');
      });
    });
    
    describe('focusedDate prop', () => {
      let r: RenderResult;
      
      beforeEach(() => {
        r = render(<DayPickerTest />);
      });
      
      it('defaults month to the current month when not provided', async () => {
        const now = getCurrentDate();
        const start = formatISODate(new Date(now.getFullYear(), now.getMonth(), 1));
        
        await expect.element(getCtxMonth(r)).toHaveTextContent(start);
      });
      
      it('provides the first day of the month of the focused day to context', async () => {
        r.rerender(<DayPickerTest focusedDate={MONTH_A} />);
        
        await expect.element(getCtxMonth(r)).toHaveTextContent(MONTH_A_START);
      });
    });

    describe('week granularity', () => {
      const WEEK_OF_JAN_10 = ['2024-01-07', '2024-01-08', '2024-01-09', '2024-01-10', '2024-01-11', '2024-01-12', '2024-01-13'];

      it('selects the whole week of a picked day as its first day, which follows the locale', async () => {
        const onChangeValue = vi.fn();
        const r = render(<DayPickerTest focusedDate={MONTH} granularity='week' onChangeValue={onChangeValue} />);

        await userEvent.click(getDay(r, '2024-01-10'));

        expect(onChangeValue).toHaveBeenLastCalledWith('2024-01-07');
        for (const day of WEEK_OF_JAN_10) await expect.element(getDay(r, day)).toHaveAttribute('aria-selected', 'true');
        await expect.element(getDay(r, '2024-01-14')).toHaveAttribute('aria-selected', 'false');

        r.rerender(<DayPickerTest focusedDate={MONTH} granularity='week' locale='de-DE' onChangeValue={onChangeValue} />);
        await userEvent.click(getDay(r, '2024-01-10', 'de-DE'));

        expect(onChangeValue).toHaveBeenLastCalledWith('2024-01-08');
      });

      it('marks the days of the next month shown in the row of a picked week as selected', async () => {
        const r = render(<DayPickerTest focusedDate={MONTH} granularity='week' />);

        await userEvent.click(getDay(r, '2024-01-30'));

        await expect.element(getDay(r, '2024-01-31')).toHaveAttribute('data-range', 'between');
        await expect.element(getDay(r, '2024-02-03')).toHaveAttribute('aria-selected', 'true');
        await expect.element(getDay(r, '2024-02-03')).toHaveAttribute('data-range', 'end');
        await expect.element(getDay(r, '2024-02-04')).toHaveAttribute('aria-selected', 'false');
      });

      it('leaves a week open at the edge of the month on both months when the days of other months are hidden', async () => {
        const WeekPicker: FC<{ month: string }> = ({ month }) => (
          <DayPicker focusedDate={month} granularity='week' value='2024-01-28'>
            <DayPickerLayout month={month} rows={ROWS}>
              <LabeledCell />
            </DayPickerLayout>
          </DayPicker>
        );
        const r = render(<WeekPicker month='2024-01-01' />);

        await expect.element(getDay(r, '2024-01-28')).toHaveAttribute('data-range', 'start');
        await expect.element(getDay(r, '2024-01-31')).toHaveAttribute('data-range', 'between');

        r.rerender(<WeekPicker month='2024-02-01' />);

        await expect.element(getDay(r, '2024-02-01')).toHaveAttribute('data-range', 'between');
        await expect.element(getDay(r, '2024-02-03')).toHaveAttribute('data-range', 'end');
      });

      it('disables a week by its first day and picks the week of min whole, also when it starts in the previous month', async () => {
        const onChangeValue = vi.fn();
        const r = render(<DayPickerTest focusedDate={MONTH} granularity='week' min='2024-01-03' disabledDates={['2024-01-14']} onChangeValue={onChangeValue} />);

        await expect.element(getDay(r, '2024-01-17')).toHaveAttribute('aria-disabled', 'true');

        await userEvent.click(getDay(r, '2024-01-02'));

        expect(onChangeValue).toHaveBeenLastCalledWith('2023-12-31');
        await expect.element(getDay(r, '2024-01-01')).toHaveAttribute('aria-selected', 'true');
      });
    });

    describe('cell template', () => {
      const MarkedDay: FC = () => {
        const { date, label, fields } = useDayPickerCellContext();
      
        return <DayPickerCell data-testid={`day-${date}`}>{`${label}/${fields?.month}`}</DayPickerCell>;
      };
    
      it('renders the layout children once per day with the day in context', async () => {
        const r = render(
          <DayPicker defaultFocusedDate='2026-03-10'>
            <DayPickerLayout>
              <MarkedDay />
            </DayPickerLayout>
          </DayPicker>
        );
      
        await expect.element(r.getByTestId('day-2026-03-15')).toHaveTextContent('15/3');
        await expect.element(r.getByTestId('day-2026-03-31')).toHaveTextContent('31/3');
      });
    
      it('gives the fields and label in the calendar system and locale of the picker', async () => {
        const r = render(
          <DayPicker defaultFocusedDate='2025-03-21' calendar={createCalendarSystem('persian')} locale='en-US'>
            <DayPickerLayout>
              <MarkedDay />
            </DayPickerLayout>
          </DayPicker>
        );
      
        await expect.element(r.getByTestId('day-2025-03-21')).toHaveTextContent('1/1');
      });
    });
  });
  
  describe('Accessibility', () => {
    describe('right-to-left', () => {
      const RtlTest = () => (
        <div dir='rtl'>
          <DayPicker defaultFocusedDate='2024-03-13' locale='ar-EG'>
            <DayPickerLayout weekStartsOn={6}>
              <LabeledCell />
            </DayPickerLayout>
          </DayPicker>
        </div>
      );
      
      const getRtlDay = (r: RenderResult, day: string) => getDay(r, day, 'ar-EG');
      
      it('puts the first day of the week on the right', async () => {
        const r = render(<RtlTest />);
        
        const saturday = getRtlDay(r, '2024-03-09').element();
        const friday = getRtlDay(r, '2024-03-15').element();
        
        expect(saturday.getAttribute('data-col')).toBe('0');
        expect(saturday.getBoundingClientRect().left).toBeGreaterThan(friday.getBoundingClientRect().left);
      });
      
    });
    
    describe('tab stop', () => {
      const getTabbables = (r: RenderResult) => getCells(r).filter((el) => el.getAttribute('tabindex') === '0');
      
      const TabStopTest = (props?: Partial<ComponentProps<typeof DayPicker>>) => (
        <>
          <button type='button'>before</button>
          <DayPicker defaultFocusedDate='2024-03-01' {...props}>
            <DayPickerLayout>
              <LabeledCell />
            </DayPickerLayout>
          </DayPicker>
        </>
      );
      
      it('Tab moves focus into the grid and arrows continue from there', async () => {
        const r = render(<TabStopTest />);
        
        r.getByRole('button').focus();
        await userEvent.tab();
        await expect.element(getDay(r, '2024-03-01')).toHaveFocus();
        
        await userEvent.keyboard('{ArrowRight}');
        await expect.element(getDay(r, '2024-03-02')).toHaveFocus();
        await expect.poll(() => getTabbables(r)).toHaveLength(1);
        await expect.element(getDay(r, '2024-03-02')).toHaveAttribute('tabindex', '0');
      });
      
      it('keeps the tab stop on the visible month of a scroller', async () => {
        const r = render(
          <DayPicker defaultFocusedDate='2024-03-01'>
            <DayPickerScroller>
              <DayPickerScrollerContent>
                <DayPickerScrollerLayout>
                  <LabeledCell />
                </DayPickerScrollerLayout>
              </DayPickerScrollerContent>
            </DayPickerScroller>
          </DayPicker>
        );
        
        await expect.poll(() => getTabbables(r)).toHaveLength(1);
        await expect.element(getDay(r, '2024-03-01')).toHaveAttribute('tabindex', '0');
      });
    });

    describe('two months side by side', () => {
      const TwoMonths = (props?: Partial<ComponentProps<typeof DayPicker>>) => (
        <DayPicker defaultFocusedDate='2024-01-31' {...props}>
          <DayPickerLayout month='2024-01-01' offset={0} includeOverflowDays data-testid='january'>
            <LabeledCell />
          </DayPickerLayout>
          <DayPickerLayout month='2024-02-01' offset={1} includeOverflowDays data-testid='february'>
            <LabeledCell />
          </DayPickerLayout>
        </DayPicker>
      );

      const dayIn = (r: RenderResult, month: string, day: string) =>
        page.elementLocator(r.getByTestId(month)).getByRole('gridcell', { name: formatCalendarDate(gregorianCalendar, day, 'en-US', { dateStyle: 'full' }), exact: true });

      it('moves the focus by the keyboard to the day in its own month, never to the same day shown in the other month', async () => {
        const r = render(<TwoMonths />);

        dayIn(r, 'january', '2024-01-31').element().focus();
        await userEvent.keyboard('{ArrowRight}');
        await expect.element(dayIn(r, 'february', '2024-02-01')).toHaveFocus();

        await userEvent.keyboard('{ArrowLeft}');
        await expect.element(dayIn(r, 'january', '2024-01-31')).toHaveFocus();
        expect(getCells(r).filter((cell) => cell.getAttribute('tabindex') === '0')).toEqual([dayIn(r, 'january', '2024-01-31').element()]);
      });

      it('keeps the focus on the last shown day when the keyboard leads past the two months, also over a day of the next month shown in the row', async () => {
        const r = render(<TwoMonths defaultFocusedDate='2024-02-29' />);

        dayIn(r, 'february', '2024-02-29').element().focus();
        await userEvent.keyboard('{ArrowRight}{ArrowDown}{PageDown}');

        await expect.element(dayIn(r, 'february', '2024-02-29')).toHaveFocus();
        await expect.element(dayIn(r, 'february', '2024-02-29')).toHaveAttribute('tabindex', '0');
      });

      it('selects a day by a click on it in the other month and moves the focus to the day in its own month', async () => {
        const onChangeValue = vi.fn();
        const r = render(<TwoMonths onChangeValue={onChangeValue} />);

        await userEvent.click(dayIn(r, 'january', '2024-02-02'));

        expect(onChangeValue).toHaveBeenLastCalledWith('2024-02-02');
        await expect.element(dayIn(r, 'february', '2024-02-02')).toHaveFocus();
        await expect.element(dayIn(r, 'january', '2024-02-02')).toHaveAttribute('aria-selected', 'true');
      });
    });

    describe('APG', () => {
      const MonthTest = (props?: Partial<ComponentProps<typeof DayPicker>>) => (
        <DayPicker defaultFocusedDate='2024-03-01' locale='en-US' {...props}>
          <DayPickerLayout>
            <LabeledCell />
          </DayPickerLayout>
        </DayPicker>
      );

      const press = async (r: RenderResult, from: string, keys: string) => {
        getDay(r, from).element().focus();
        await userEvent.keyboard(keys);
      };

      describe('keyboard', () => {
        it('marks only today with aria-current="date"', async () => {
          const r = render(<MonthTest today='2024-03-20' />);

          await expect.element(getDay(r, '2024-03-20')).toHaveAttribute('aria-current', 'date');
          expect(r.container.querySelectorAll('[aria-current]')).toHaveLength(1);
        });

        it('arrows past the end of the month into the next one when the layout follows the focused day', async () => {
          const r = render(<MonthTest />);

          await press(r, '2024-03-30', '{ArrowRight}{ArrowRight}');

          await expect.element(getDay(r, '2024-04-01')).toHaveFocus();
        });

        it('moves a year with Shift+PageDown in a scroller, whose month is rendered only once the focus moves', async () => {
          const r = render(
            <DayPicker defaultFocusedDate='2024-03-01'>
              <DayPickerScroller>
                <DayPickerScrollerContent>
                  <DayPickerScrollerLayout>
                    <LabeledCell />
                  </DayPickerScrollerLayout>
                </DayPickerScrollerContent>
              </DayPickerScroller>
            </DayPicker>
          );

          await press(r, '2024-03-01', '{Shift>}{PageDown}{/Shift}');

          await expect.element(getDay(r, '2025-03-01')).toHaveFocus();
        });

        it('Enter selects the focused day', async () => {
          const onChangeValue = vi.fn();
          const r = render(<MonthTest defaultFocusedDate='2024-03-13' onChangeValue={onChangeValue} />);

          await press(r, '2024-03-13', '{ArrowRight}{Enter}');

          expect(onChangeValue).toHaveBeenLastCalledWith('2024-03-14');
          await expect.element(getDay(r, '2024-03-14')).toHaveAttribute('aria-selected', 'true');
        });
      });
    });
  });
});