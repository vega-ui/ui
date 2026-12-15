import { FC, ReactNode, useMemo } from 'react';
import { createDayPickerGrid } from '../../helpers';
import { DayPickerRowGroup, type DayPickerRowGroupProps } from '../DayPickerRowGroup';
import { DayPickerRow } from '../DayPickerRow';

import { createCalendarDayFormatter, getFirstDayOfWeek } from '@vega-ui/i18n';
import { FOLLOWING } from '@vega-ui/widgets/dates';
import { useMergeRefs } from '@vega-ui/hooks';
import { DayPickerCellProvider, useDayPickerInternalContext, useDayPickerMonthContext } from '../../contexts';

export interface DayPickerLayoutProps extends DayPickerRowGroupProps {
  /**
   * Template of a day cell, rendered once for every day of the grid.
   * Read the day with `useDayPickerCellContext()`; usually `<DayPickerCell />`.
   */
  children: ReactNode;
  
  /**
   * Number of grid rows (typically 5 or 6 depending on the month).
   * @default 6
   */
  rows?: number;
  
  /**
   * Month to render, given as a `YYYY-MM-DD` string of any day in it.
   * Defaults to the month of the focused day of the parent DayPicker, which
   * the layout then follows. A layout with a given month shows only that month,
   * and the keyboard stops at the edge of the days the layouts show.
   */
  month?: string;
  
  /**
   * Page index used to keep row indexes unique when several months
   * are rendered side by side (e.g., by a scroller).
   * @default 0
   */
  offset?: number;
  
  /**
   * Whether to render days from previous and next months
   * to fill the full grid, as `outsideMonth` days that are selected like any day. If false, the
   * overflow cells are empty, with `data-empty`.
   * @default false
   */
  includeOverflowDays?: boolean;
  
  /**
   * Locale used for formatting the day label.
   * Defaults to the locale of the picker.
   */
  locale?: string;
  
  /**
   * Display format of the day (Intl.DateTimeFormat).
   * Example: "numeric", "2-digit".
   * @default "numeric"
   */
  format?: Intl.DateTimeFormatOptions['day'];
  
  /**
   * Defines the first day of the week.
   * 0 = Sunday, 1 = Monday, … 6 = Saturday.
   * Defaults to the first day of the week of the locale.
   */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
}

/**
 * DayPickerLayout is the default grid renderer for DayPicker.
 *
 * It generates a complete month view in the DayPicker's calendar system
 * using `createDayPickerGrid`, handling overflow days and locale-aware day
 * formatting.
 *
 * Its children are the template of a day cell, rendered once per day inside
 * the cell context (`useDayPickerCellContext`), usually `<DayPickerCell />`.
 * Cells sit in a Row and RowGroup structure, so focus,
 * keyboard navigation, selection and disabled cells work as in Grid.
 */
export const DayPickerLayout: FC<DayPickerLayoutProps> = ({
  month: _month,
  locale: _locale,
  format = 'numeric',
  rows = 6,
  offset = 0,
  includeOverflowDays = false,
  weekStartsOn: _weekStartsOn,
  ref,
  children,
  ...props
}) => {
  const { handle, calendar, locale: contextLocale, today } = useDayPickerInternalContext()
  const { month: contextMonth } = useDayPickerMonthContext()
  const rowGroupRef = useMergeRefs([_month === undefined ? handle.part(FOLLOWING) : undefined, ref])
  const locale = _locale ?? contextLocale
  const month = _month ?? contextMonth
  const weekStartsOn = _weekStartsOn ?? getFirstDayOfWeek(locale)

  const grid = useMemo(() => {
    if (month === undefined) return []

    const formatDay = createCalendarDayFormatter(calendar, locale, format)
    const rowsOfDays = createDayPickerGrid({ month, calendar, rows, offset, includeOverflowDays, weekStartsOn })

    return rowsOfDays.map(({ row, data }) => ({
      row,
      data: data.map(({ col, date, inCurrentMonth }) => ({
        col,
        date,
        fields: date === undefined ? undefined : calendar.toFields(date),
        label: date === undefined ? '' : formatDay(date),
        inMonth: inCurrentMonth,
        isToday: date !== undefined && date === today,
      })),
    }))
  }, [month, calendar, locale, format, rows, offset, includeOverflowDays, weekStartsOn, today])

  return (
    <DayPickerRowGroup ref={rowGroupRef} {...props}>
      {grid.map(({ row, data }) => (
        <DayPickerRow row={row} key={row}>
          {data.map(({ col, ...cell }) => (
            <DayPickerCellProvider key={col} col={col} {...cell}>
              {children}
            </DayPickerCellProvider>
          ))}
        </DayPickerRow>
      ))}
    </DayPickerRowGroup>
  )
}
