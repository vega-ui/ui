# DayPicker

## Doc Profile

`advanced interactive`

## Summary

`DayPicker` is the lower-level day-grid subsystem used by the calendar stack. It builds on `Grid` and supports single, multiple, and range date selection while exposing layout, row, item, and scroller parts.

## Imports

```tsx
import {
  DayPicker,
  DayPickerCell,
  DayPickerItem,
  DayPickerLayout,
  DayPickerRow,
  DayPickerRowGroup,
  DayPickerScroller,
  DayPickerScrollerContent,
  DayPickerScrollerLayout,
  createDayPickerGrid,
  useDayPickerCellContext,
  useDayPickerContext,
  useDayPickerScrollerContext,
  type DayPickerGridCell,
  type DayPickerGridOptions,
  type DayPickerGridRow,
  type DayPickerCellContextData,
  type DayPickerCellProps,
  type DayPickerItemProps,
  type DayPickerLayoutProps,
  type DayPickerProps,
  type DayPickerRowGroupProps,
  type DayPickerRowProps,
  type DayPickerScrollerContentProps,
  type DayPickerScrollerLayoutProps,
  type DayPickerScrollerProps,
} from '@vega-ui/react';
```

## Exported Types

- `DayPickerProps`
- `DayPickerLayoutProps`
- `DayPickerRowGroupProps`
- `DayPickerRowProps`
- `DayPickerItemProps`
- `DayPickerCellProps`
- `DayPickerCellContextData`
- `DayPickerScrollerProps`
- `DayPickerScrollerContentProps`
- `DayPickerScrollerLayoutProps`
- `DayPickerGridCell`, `DayPickerGridRow`, `DayPickerGridOptions`

## Minimal Composition

<!-- example: day-picker/minimal-composition.tsx -->
```tsx
import { DayPicker, DayPickerCell, DayPickerLayout } from '@vega-ui/react';

export const locales = ['en-US', 'ru-RU', 'ar-EG', 'he-IL'];

export default function MinimalComposition({ locale = 'en-US' }: { locale?: string }) {
  return (
    <DayPicker aria-label='Days' locale={locale} defaultFocusedDate='2026-11-01'>
      <DayPickerLayout>
        <DayPickerCell />
      </DayPickerLayout>
    </DayPicker>
  );
}
```
<!-- /example -->

## Required Parts

- `DayPicker`: root day-selection subsystem

## Optional Parts

- `DayPickerLayout`
- `DayPickerRowGroup`
- `DayPickerRow`
- `DayPickerItem`
- `DayPickerCell`: the cell, placed as the template of the layouts
- `DayPickerScroller`
- `DayPickerScrollerContent`
- `DayPickerScrollerLayout`

## Composition Order

1. `DayPicker`
2. either `DayPickerLayout` with a cell template as children (`<DayPickerCell />` or a custom one) or custom row/item composition
3. optional scroller wrapper for paged month navigation

## Variants

- Selection: `single`, `multiple`, `range`
- Layout: static grid or scroller-based month paging
- Period: the month of the focused day — `focusedDate` / `defaultFocusedDate`, otherwise the first selected day, otherwise `today`
- Locale and calendar system: `locale` and `calendar` props, defaulting to `"en-US"` and the Gregorian calendar

## Related Docs

- [Anatomy](./anatomy.md)
- [Examples](./examples.md)
- [API](./api.md)
- [Styling](./styling.md)
- [Accessibility](./accessibility.md)
- [Comparison](./comparison.md)
- [Patterns](./patterns.md)
- [Troubleshooting](./troubleshooting.md)

## Edge Cases

- Overflow days are selectable days of other months: they change the visual density, and a click on one shows its month.
- Disabled, selected, outside-month, and focused dates must remain distinguishable.
- Keyboard navigation crosses months while a layout follows the focused day: a `DayPickerLayout` without `month` or a `DayPickerScroller`. Layouts with a given `month` only show their months, so the keyboard stops at the edge of the shown days and never lands on a day of another month.
- Without `today`, today is read after hydration, so the server renders no days unless `today`, `defaultFocusedDate`, or a selection is passed.
- Cell keys (`value`, `min`, `max`, `disabledDates`, `focusedDate`, `today`) are `YYYY-MM-DD` days in every calendar system; only the grid shape and labels follow `calendar`.

## Common Mistakes

- Reimplementing date-grid math instead of using `createDayPickerGrid`.
- Passing numeric years, zero-based months, or timestamps instead of `YYYY-MM-DD` strings.
- Losing selection visibility in custom `DayPickerItem` rendering.
- Treating it like a consumer-ready calendar instead of a low-level picker subsystem.
