import { FC, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { page, userEvent } from 'vitest/browser';

import { MonthField, type MonthFieldProps } from '../MonthField';
import { MonthFieldCalendar, MonthFieldInput, MonthFieldTrigger } from '../components';
import { Popover, PopoverContent, PopoverTrigger } from '../../Popover';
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
} from '../../Calendar';
import { MonthPickerCell, MonthPickerLayout } from '../../MonthPicker';
import { YearPickerCell, YearPickerScrollerLayout, YearPickerScrollerContent } from '../../YearPicker';

afterEach(cleanup);

beforeEach(() => {
  vi.setSystemTime(new Date(2026, 0, 15))
})

const MonthFieldTest: FC<Partial<MonthFieldProps>> = (props) => (
  <form>
    <MonthField format='MM.yyyy' {...props}>
      <MonthFieldInput aria-label='Month' name='month' />
      <Popover placement='bottom-end'>
        <PopoverTrigger asChild>
          <MonthFieldTrigger square aria-label='Open calendar' />
        </PopoverTrigger>
        <PopoverContent>
          <MonthFieldCalendar aria-label='Choose a month'>
            <CalendarHeader>
              <CalendarPrevButton square aria-label='Previous year' />
              <CalendarHeading>
                <CalendarViewButton view='year'>
                  <CalendarYearLabel />
                </CalendarViewButton>
              </CalendarHeading>
              <CalendarNextButton square aria-label='Next year' />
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
  </form>
);

const input = () => page.getByRole('textbox', { name: 'Month' });
const trigger = () => page.getByRole('button', { name: 'Open calendar' });
const dialog = () => page.getByRole('dialog', { name: 'Choose a month' });
const month = (name: string) => dialog().getByRole('gridcell', { name, exact: true });

const settle = () => Promise.allSettled(document.getAnimations().map((animation) => animation.finished));

describe('MonthField', () => {
  describe('Critical User Paths', () => {
    it('reports the first day of a typed month and selects it in the calendar', async () => {
      const onChangeValue = vi.fn();
      render(<MonthFieldTest onChangeValue={onChangeValue} />);

      await userEvent.type(input(), '032026');

      await expect.element(input()).toHaveValue('03.2026');
      expect(onChangeValue).toHaveBeenLastCalledWith('2026-03-01');
      await userEvent.click(trigger());
      await expect.element(month('March')).toHaveAttribute('aria-selected', 'true');
      await expect.element(month('March')).toHaveFocus();
    });

    it('writes a picked month into the input, closes the calendar and returns the focus to the trigger', async () => {
      const onChangeValue = vi.fn();
      const onInput = vi.fn();
      render(<MonthFieldTest onChangeValue={onChangeValue} />);
      input().element().addEventListener('input', onInput);

      (trigger().element() as HTMLElement).focus();
      await userEvent.keyboard('{Enter}');
      await settle();
      await userEvent.click(month('May'));

      await expect.element(input()).toHaveValue('05.2026');
      expect(onChangeValue).toHaveBeenLastCalledWith('2026-05-01');
      expect(onInput).toHaveBeenCalledTimes(1);
      await expect.element(dialog()).not.toBeInTheDocument();
      await expect.element(trigger()).toHaveFocus();
    });

    it('steps years with the header buttons and goes back to the months from the years', async () => {
      render(<MonthFieldTest />);

      await userEvent.click(trigger());
      await userEvent.click(page.getByRole('button', { name: 'Next year' }));
      await userEvent.click(dialog().getByRole('button', { name: '2027' }));
      await settle();
      await userEvent.click(dialog().getByRole('gridcell', { name: '2030' }));
      await settle();
      await userEvent.click(month('July'));

      await expect.element(input()).toHaveValue('07.2030');
    });

    it('shows the month of a value set by the parent', async () => {
      const Controlled = () => {
        const [value, setValue] = useState('');

        return (
          <>
            <MonthFieldTest value={value} onChangeValue={setValue} />
            <button type='button' onClick={() => setValue('2026-11-20')}>Fill</button>
          </>
        );
      };
      render(<Controlled />);

      await userEvent.click(page.getByRole('button', { name: 'Fill' }));

      await expect.element(input()).toHaveValue('11.2026');
    });
  });

  describe('Error handling', () => {
    it('makes a typed month outside min and max invalid and disables those months in the calendar', async () => {
      render(<MonthFieldTest min='2026-03-15' max='2026-10-02' />);

      await userEvent.type(input(), '022026');

      expect((input().element() as HTMLInputElement).validity.valid).toBe(false);
      await userEvent.click(trigger());
      await expect.element(month('February')).toHaveAttribute('aria-disabled', 'true');
      await expect.element(month('March')).not.toHaveAttribute('aria-disabled', 'true');
      await expect.element(month('November')).toHaveAttribute('aria-disabled', 'true');
    });

    it('keeps the month of a read-only field when a month is picked', async () => {
      render(<MonthFieldTest readOnly defaultValue='2026-04-01' />);

      await userEvent.click(trigger());
      await settle();
      await userEvent.click(month('June'));

      await expect.element(input()).toHaveValue('04.2026');
    });
  });
});
