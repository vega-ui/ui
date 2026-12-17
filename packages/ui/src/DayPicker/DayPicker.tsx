import { PropsWithChildren, Ref, useCallback, useImperativeHandle, useMemo, useState } from 'react';
import { createInput } from '@vega-ui/core';
import { useMergeRefs } from '@vega-ui/hooks';
import { useOutput, useWidget, useSnapshot } from '../internals/widget';
import { csx, parseISODate } from '@vega-ui/utils';
import { addISODays, CalendarSystem, DAYS_IN_WEEK, getCalendarMonthStart, getFirstDayOfWeek, getISOWeekStart, gregorianCalendar } from '@vega-ui/i18n';
import { GridKeys, GridItemSize, GridItemVariant, GridProps, GridApiRef, GridSelection } from '../Grid';
import { eraseKey, GridProvider } from '../Grid/contexts'
import { FOCUS, GridEntry } from '@vega-ui/widgets/grid';
import style from './style.module.css';
import { Slot } from '../Slot';
import { CalendarValue, createPeriodPicker, dayRules, PeriodValue, SHOW } from '@vega-ui/widgets/dates'
import { useToday } from '../internals/calendar';
import { DayPickerMonthProvider, DayPickerProvider } from './contexts';

export interface DayPickerProps<SelectionMode extends GridSelection = 'single'> extends Omit<GridProps<string, SelectionMode>, 'active' | 'defaultActive' | 'onChangeActive' | 'apiRef' | 'value' | 'defaultValue' | 'onChangeValue'> {
  /**
   * Ref to the grid’s imperative API, with `YYYY-MM-DD` keys.
   * - `focus(date?)` — moves focus to the day of this date, or to the tab stop without one; a day that is not rendered yet takes focus as soon as it renders
   */
  apiRef?: Ref<GridApiRef<string>>

  /**
   * Controlled focused day as a `YYYY-MM-DD` string. The picker shows its month,
   * and the day is the tab stop of the grid when it can be focused.
   */
  focusedDate?: string

  /**
   * Initial focused day for uncontrolled usage.
   * Defaults to the first selected day, otherwise to `today`.
   */
  defaultFocusedDate?: string

  /**
   * Fires with the newly focused day when the focus moves, also to another month.
   */
  onChangeFocusedDate?(date: string): void

  /**
   * Moves the focus to the tab stop of the grid when the picker mounts, like
   * `autofocus` of a native control.
   */
  autoFocus?: boolean

  /**
   * Today as a `YYYY-MM-DD` string: the day marked with `aria-current="date"`.
   * Defaults to the date of the device, read after hydration, so the server
   * and the client render the same markup, and follows the device when the
   * day or the time zone changes.
   */
  today?: string

  /**
   * Calendar system the month grid is built in.
   * Defaults to the Gregorian calendar.
   */
  calendar?: CalendarSystem

  /**
   * BCP 47 locale of the labels and of the first day of the week, e.g. `de-DE`.
   * @default "en-US"
   */
  locale?: string

  /**
   * Controls the size of the cells.
   *
   * @default 'sm'
   */
  size?: GridItemSize

  /**
   * Color of the selected cells.
   *
   * @default 'secondary'
   */
  variant?: GridItemVariant

  /**
   * Disabled dates, marked with `aria-disabled`: they cannot be selected, and
   * keyboard navigation skips them like the dates outside `min` and `max`.
   * A cell with its own `disabled` is skipped the same way.
   * Can be a function `(date) => boolean`, an array of `YYYY-MM-DD` dates, or a single date.
   */
  disabledDates?: GridKeys<string>

  /**
   * Controlled selection value, shaped by the `selection` mode; all dates are `YYYY-MM-DD` strings:
   * - 'single'   — a string, `''` when nothing is selected
   * - 'multiple' — an array of strings
   * - 'range'    — a `[start, end]` tuple with `start` not after `end`, `''` marks an unset bound
   *
   * Malformed or non-existent dates are treated as unselected.
   */
  value?: CalendarValue<SelectionMode>

  /**
   * Uncontrolled initial selection value, shaped by the `selection` mode.
   */
  defaultValue?: CalendarValue<SelectionMode>

  /**
   * Fires when the user changes the selection, with the value shaped by the `selection` mode.
   */
  onChangeValue?(value: CalendarValue<SelectionMode>): void

  /**
   * What a pick selects:
   * - 'day' — the picked day
   * - 'week' — the week of the picked day, as the `YYYY-MM-DD` of its first
   *   day, which follows `locale`; all its days are selected, `disabledDates`
   *   is checked against the first day of each week, and the weeks of `min`
   *   and `max` can be picked whole
   * @default 'day'
   */
  granularity?: 'day' | 'week'
}

/**
 * DayPicker is a high-level calendar day selection component built on
 * top of Grid. It provides the selection engine, keyboard
 * navigation, focus management, and range behavior, while leaving the
 * visual layout fully customizable through composition.
 *
 * Cells are keyed by `YYYY-MM-DD` strings, so `value`, `min`, `max`,
 * `disabledDates` and `focusedDate` are ISO days in any calendar system.
 *
 * The picker shows the month of the focused day. Keyboard navigation follows
 * the WAI-ARIA date picker pattern and crosses months: arrows move by a day or
 * a week, Home / End to the first or last day of the week, PageUp / PageDown
 * to the same day of the previous or next month, and Shift + PageUp / PageDown
 * to the same day of the previous or next year.
 *
 * The tab stop is the focused day; without one it is the selected day,
 * otherwise today, otherwise the first available day of the month.
 */
export const DayPicker = <SelectionMode extends GridSelection = 'single'>({
  children,
  size = 'sm',
  variant = 'secondary',
  selection = 'single' as SelectionMode,
  calendar = gregorianCalendar,
  locale = 'en-US',
  today: _today,
  apiRef,
  cells,
  wrap = 'horizontal',
  getNextKey,
  disabledDates,
  granularity = 'day',
  readOnly,
  value,
  defaultValue,
  min,
  max,
  resolveRange,
  compare,
  onChangeValue,
  focusedDate,
  defaultFocusedDate,
  onChangeFocusedDate,
  autoFocus,
  asChild,
  className,
  ref,
  ...props
}: PropsWithChildren<DayPickerProps<SelectionMode>>) => {
  const today = useToday(_today)
  const [widget] = useState(() => createPeriodPicker(dayRules))
  const weekStartsOn = getFirstDayOfWeek(locale)
  const weeks = granularity === 'week'
  const unitOf = useMemo(() => {
    if (!weeks) return undefined

    return (key: string) => (parseISODate(key) ? getISOWeekStart(key, weekStartsOn) : undefined)
  }, [weeks, weekStartsOn])

  const handle = useWidget(widget, (entries: readonly GridEntry<string>[]) => ({
    entries,
    cells,
    wrap,
    getNextKey,
    selection,
    disabledDates,
    readOnly,
    value,
    defaultValue,
    onChangeValue: onChangeValue as ((value: PeriodValue) => void) | undefined,
    min: weeks && min !== undefined ? getISOWeekStart(min, weekStartsOn) : min,
    max: weeks && max !== undefined ? addISODays(getISOWeekStart(max, weekStartsOn), DAYS_IN_WEEK - 1) : max,
    unitOf,
    resolveRange,
    compare,
    focusedDate,
    defaultFocusedDate,
    onChangeFocusedDate: (date: string | undefined) => {
      if (date !== undefined) onChangeFocusedDate?.(date)
    },
    calendar,
    weekStartsOn,
    today,
    autoFocus,
  }))

  useImperativeHandle(apiRef, () => ({ focus: (date?: string) => void handle.send(createInput(FOCUS, { key: date })) }), [handle])

  const focused = useSnapshot(handle, widget.focusedOf)
  const month = focused === undefined ? undefined : getCalendarMonthStart(calendar, focused)
  const origin = useSnapshot(handle, widget.originOf)
  const anchor = origin === undefined ? undefined : getCalendarMonthStart(calendar, origin)

  const show = useCallback((date: string, page: HTMLElement) => void handle.send(createInput(SHOW, { key: date, keys: handle.elements.within(page) })), [handle])

  const Element = asChild ? Slot : 'div'
  const attrs = useOutput(handle, widget.output.root)
  const rootRef = useMergeRefs([handle.root, ref])

  return (
    <DayPickerProvider handle={handle} calendar={calendar} locale={locale} today={today} show={show}>
      <DayPickerMonthProvider month={month} anchor={anchor}>
        <GridProvider {...eraseKey({ handle, grid: widget })}>
          <Element ref={rootRef} className={csx(style.grid, className)} data-size={size} data-variant={variant} {...handle.listen(attrs, props)}>
            {children}
          </Element>
        </GridProvider>
      </DayPickerMonthProvider>
    </DayPickerProvider>
  )
}
