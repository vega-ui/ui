# DayPicker API

## Root Props


<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `apiRef` | `Ref<GridApiRef<string>>` | — | No | Ref to the grid’s imperative API, with `YYYY-MM-DD` keys. `focus(date?)` — moves focus to the day of this date, or to the tab stop without one; a day that is not rendered yet takes focus as soon as it renders |
| `focusedDate` | `string` | — | No | Controlled focused day as a `YYYY-MM-DD` string. The picker shows its month, and the day is the tab stop of the grid when it can be focused. |
| `defaultFocusedDate` | `string` | — | No | Initial focused day for uncontrolled usage. Defaults to the first selected day, otherwise to `today`. |
| `onChangeFocusedDate` | `(date: string) => void` | — | No | Fires with the newly focused day when the focus moves, also to another month. |
| `autoFocus` | `boolean` | — | No | Moves the focus to the tab stop of the grid when the picker mounts, like `autofocus` of a native control. |
| `today` | `string` | — | No | Today as a `YYYY-MM-DD` string: the day marked with `aria-current="date"`. Defaults to the date of the device, read after hydration, so the server and the client render the same markup, and follows the device when the day or the time zone changes. |
| `calendar` | `CalendarSystem` | `gregorianCalendar` | No | Calendar system the month grid is built in. Defaults to the Gregorian calendar. |
| `locale` | `string` | `'en-US'` | No | BCP 47 locale of the labels and of the first day of the week, e.g. `de-DE`. |
| `size` | `GridItemSize` | `'xs'` | No | Controls the size of the cells. |
| `variant` | `GridItemVariant` | `'secondary'` | No | Color of the selected cells. |
| `disabledDates` | `GridKeys<string>` | — | No | Disabled dates, marked with `aria-disabled`: they cannot be selected, and keyboard navigation skips them like the dates outside `min` and `max`. A cell with its own `disabled` is skipped the same way. Can be a function `(date) => boolean`, an array of `YYYY-MM-DD` dates, or a single date. |
| `value` | `CalendarValue<SelectionMode>` | — | No | Controlled selection value, shaped by the `selection` mode; all dates are `YYYY-MM-DD` strings: 'single' — a string, `''` when nothing is selected; 'multiple' — an array of strings; 'range' — a `[start, end]` tuple with `start` not after `end`, `''` marks an unset bound. Malformed or non-existent dates are treated as unselected. |
| `defaultValue` | `CalendarValue<SelectionMode>` | — | No | Uncontrolled initial selection value, shaped by the `selection` mode. |
| `onChangeValue` | `(value: CalendarValue<SelectionMode>) => void` | — | No | Fires when the user changes the selection, with the value shaped by the `selection` mode. |
| `granularity` | `'day' \| 'week'` | `'day'` | No | What a pick selects: 'day' — the picked day; 'week' — the week of the picked day, as the `YYYY-MM-DD` of its first. day, which follows `locale`; all its days are selected, `disabledDates` is checked against the first day of each week, and the weeks of `min` and `max` can be picked whole |
| `max` | `SelectionMode extends GridSelection ? string : never` | — | No | The largest key that can be selected, by the `compare` order, or by position without `compare`. |
| `min` | `SelectionMode extends GridSelection ? string : never` | — | No | The smallest key that can be selected, by the `compare` order, or by position without `compare`. |
| `readOnly` | `boolean` | — | No | Makes the selection read-only like a native `readonly` input: the grid gets `aria-readonly="true"`, navigation still works, and selecting a cell neither changes the selection nor calls `onChangeValue`. |
| `selection` | `SelectionMode` | `'single'` | No | Selection mode. Without it the grid has no selection: cells have no `aria-selected` and clicks do not select. `'single'` — only one cell can be selected at a time; `'multiple'` — independent multi-selection, the recommended model of the WAI-ARIA listbox pattern: a click, Enter or Space toggles a cell, moving the focus keeps the selection, Shift + arrows add the cells from the most recently selected one, Shift + Space selects from the most recently selected cell to the focused one, a pointer drag adds the cells in between, and Ctrl+A or Command+A selects all; `'range'` — range selection between two points (Shift + arrows or pointer drag); it has no select all |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref to the grid’s root element. |
| `asChild` | `boolean` | `false` | No | When `true`, renders the child element instead of a `<div>`, merging the props, for example a `<table>`. |
| `cells` | `readonly GridLayoutCell<string>[]` | — | No | The cells of the grid as data: the key, row and column of every cell, whether it is rendered or not. With it the grid knows its cells before they render: the server HTML has the right tab stop, the cells mount in one commit, the arrow keys and Shift + arrows move through cells that are not rendered, and `compare`, `getNextKey` and `resolveRange` are not needed for a grid that renders only part of its cells. A rendered cell that is not in `cells` is not seen by the grid. `disabled: true` in an entry disables the cell like the `disabled` of its `GridCell`, also while it is not rendered; the cell is disabled when either says so. Without it the grid learns its cells from the rendered `GridCell`s. |
| `wrap` | `GridWrap` | `'horizontal'` | No | Navigation wrap mode. 'horizontal' — wrap across columns within the same row; 'vertical' — wrap across rows within the same column; 'both' — enable both behaviors; undefined — no wrapping |
| `getNextKey` | `(intent: GridIntent, from: string, next: string \| undefined) => string \| undefined` | — | No | Overrides keyboard navigation. Receives the navigation intent (`forward` and `backward` follow the text direction), the key of the cell it starts from and the key the grid would move to by default, and returns the key to move to, or `undefined` to stay. A key of a cell that is not rendered yet becomes the active cell and takes focus as soon as it renders. |
| `resolveRange` | `(start: string, end: string) => string[]` | — | No | Given the start and the end key, ordered by `compare`, returns the list of keys forming the range. With `selection="range"` it resolves the range. With `selection="multiple"` Shift + arrows, a pointer drag and Ctrl+A take their keys from it instead of the rendered cells, and Ctrl+A selects the range from the `gridStart` to the `gridEnd` key of `getNextKey`: pass both when not every cell is rendered, as in a virtualized grid. Return only the keys that can be selected. |
| `compare` | `(a: string, b: string) => number` | — | No | Orders two cell keys for ranges, `min` and `max`, like the compare function of `Array.prototype.sort`: a negative number when `a` comes first, a positive number when `b` comes first, and `0` for the same place. Without it the cells are ordered by their position, the row and then the column, and a key of a cell that is not rendered is not ordered: pass it for keys with an order of their own, like dates, and for grids that render only part of their cells. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- `DayPickerLayout`
- `DayPickerRowGroup`
- `DayPickerRow`
- `DayPickerItem`
- `DayPickerCell`
- `DayPickerScroller`
- `DayPickerScrollerContent`
- `DayPickerScrollerLayout`

### `DayPickerItem`

<!-- AUTO-GENERATED:PART_API:DayPickerItem:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | — | No | Date of the cell as a `YYYY-MM-DD` string, used as its key in the grid. |
| `disabled` | `boolean` | — | No | Marks the day as disabled with `aria-disabled`: it cannot be selected, and the keyboard skips it like a date of `disabledDates`. |
| `outsideMonth` | `boolean` | — | No | Marks the day as a day of another month, shown to fill the rows of the month, with `data-outside-month`. A click selects it like any day and moves the focus to it in its own month; the keyboard and the tab stop never land on it, so a day shown in two months is reached in the month it belongs to. |
| `size` | `GridItemSize` | — | No | Controls the item’s visual size. Defaults to the size of the DayPicker. |
| `variant` | `GridItemVariant` | — | No | Color of the selected item. Defaults to the variant of the DayPicker. |
| `ref` | `Ref<HTMLDivElement>` | — | No | External ref to the cell root element, merged with the internal registration ref. |
| `col` | `number` | — | Yes | Column index of the cell (0-based). Together with the `row` of its `GridRow` it places the cell for the keyboard navigation and orders the cells when the grid has no `compare`. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:DayPickerItem:end -->

### `DayPickerCell`

<!-- AUTO-GENERATED:PART_API:DayPickerCell:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `GridItemSize` | — | No | Controls the item’s visual size. Defaults to the size of the DayPicker. |
| `disabled` | `boolean` | — | No | Marks the day as disabled with `aria-disabled`: it cannot be selected, and the keyboard skips it like a date of `disabledDates`. |
| `variant` | `GridItemVariant` | — | No | Color of the selected item. Defaults to the variant of the DayPicker. |
| `ref` | `Ref<HTMLDivElement>` | — | No | External ref to the cell root element, merged with the internal registration ref. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:DayPickerCell:end -->

### `DayPickerRow`

<!-- AUTO-GENERATED:PART_API:DayPickerRow:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `row` | `number` | — | Yes | Zero-based row index for all descendant cells. Provided to descendants via context. |
| `asChild` | `boolean` | `false` | No | When `true`, renders the child element instead of a `<div>`, merging the props, for example a `<tr>`. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:DayPickerRow:end -->

### `DayPickerRowGroup`

<!-- AUTO-GENERATED:PART_API:DayPickerRowGroup:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref to the row group element. |
| `asChild` | `boolean` | `false` | No | When `true`, renders the child element instead of a `<div>`, merging the props, for example a `<tbody>`. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:DayPickerRowGroup:end -->

### `DayPickerLayout`

<!-- AUTO-GENERATED:PART_API:DayPickerLayout:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | — | Yes | Template of a day cell, rendered once for every day of the grid. Read the day with `useDayPickerCellContext()`; usually `<DayPickerCell />`. |
| `rows` | `number` | `6` | No | Number of grid rows (typically 5 or 6 depending on the month). |
| `month` | `string` | — | No | Month to render, given as a `YYYY-MM-DD` string of any day in it. Defaults to the month of the focused day of the parent DayPicker, which the layout then follows. A layout with a given month shows only that month, and the keyboard stops at the edge of the days the layouts show. |
| `offset` | `number` | `0` | No | Page index used to keep row indexes unique when several months are rendered side by side (e.g., by a scroller). |
| `includeOverflowDays` | `boolean` | `false` | No | Whether to render days from previous and next months to fill the full grid, as `outsideMonth` days that are selected like any day. If false, the overflow cells are empty, with `data-empty`. |
| `locale` | `string` | — | No | Locale used for formatting the day label. Defaults to the locale of the picker. |
| `format` | `Intl.DateTimeFormatOptions['day']` | `'numeric'` | No | Display format of the day (Intl.DateTimeFormat). Example: "numeric", "2-digit". |
| `weekStartsOn` | `0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6` | — | No | Defines the first day of the week. 0 = Sunday, 1 = Monday, … 6 = Saturday. Defaults to the first day of the week of the locale. |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref to the row group element. |
| `asChild` | `boolean` | `false` | No | When `true`, renders the child element instead of a `<div>`, merging the props, for example a `<tbody>`. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:DayPickerLayout:end -->

### `DayPickerScroller`

<!-- AUTO-GENERATED:PART_API:DayPickerScroller:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `onChangePeriod` | `(month: string) => void` | — | No | Called when a month page is scrolled into view, with the first day of that month as a `YYYY-MM-DD` string in the DayPicker's calendar system. |
| `start` | `number` | `-2` | No | Starting index used to generate the initial sequence of pages. Acts as the logical origin for the sliding index window. |
| `size` | `number` | `5` | No | Number of index segments rendered at once. Defines the size of the virtual “window” that the scroller slides over when navigating left or right. |
| `shift` | `number` | `2` | No | Number of pages appended when a scroll reaches the end of the window, so a fast swipe keeps going. Once the scroll settles, the window is re-centered on the snapped page. |
| `index` | `number` | — | No | Controls the currently active logical index. When provided, the scroller keeps the given index in view, scrolling to it if possible or rebuilding the window if needed. |
| `preserveScroll` | `boolean` | `true` | No | Preserve the currently snapped item after content changes (e.g., when pages are prepended/appended). If `true`, the scroller will restore the same snapped index using an immediate `scrollTo`. |
| `apiRef` | `Ref<IndexedSnapScrollerApiRef>` | — | No | Exposes the imperative API of the scroller. Allows programmatic control such as scrolling to an index, rebuilding the window around it when needed. |
| `onOffset` | `(value: number) => void` | — | No | Fires when the window grows at an edge. `-1` — the scroll settled on the first page (left/top edge); `+1` — the scroll reached the end (right/bottom edge). Useful for infinite loading: append/prepend pages based on the direction. |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref to the scroller’s element. |
| `defaultIndex` | `number` | — | No | Initial index of the item to snap to on mount. |
| `onScrollSnapChange` | `(element: HTMLElement, index: number) => void` | — | No | Fired when a scroll snap operation has fully completed and the scroller has settled on a new snap index. This callback is invoked after all scrolling and snapping animations have finished and the active snap position is considered stable. |
| `onScrollSnapChanging` | `(element: HTMLElement, index: number) => void` | — | No | Fired while a scroll snap operation is in progress and the active snap index is still changing. This callback may be invoked multiple times during a single scroll or swipe interaction as the scroller approaches its final snap position. Useful for optimistic UI updates, previews, or synchronizing transient state during scrolling. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:DayPickerScroller:end -->

### `DayPickerScrollerContent`

<!-- AUTO-GENERATED:PART_API:DayPickerScrollerContent:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLDivElement>` | — | No | External ref to the item's root element. Merged with the ref that registers the item with the scroller under its `index`. |
| `asChild` | `boolean` | — | No | Render the content as a child (via `Slot`) instead of a native `<div>`. Keeps attributes/refs bound to the passed child element. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:DayPickerScrollerContent:end -->

### `DayPickerScrollerLayout`

<!-- AUTO-GENERATED:PART_API:DayPickerScrollerLayout:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | — | Yes | Template of a day cell, rendered once for every day of the grid. Read the day with `useDayPickerCellContext()`; usually `<DayPickerCell />`. |
| `locale` | `string` | — | No | Locale used for formatting the day label. Defaults to the locale of the picker. |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref to the row group element. |
| `asChild` | `boolean` | `false` | No | When `true`, renders the child element instead of a `<div>`, merging the props, for example a `<tbody>`. |
| `rows` | `number` | `6` | No | Number of grid rows (typically 5 or 6 depending on the month). |
| `includeOverflowDays` | `boolean` | `false` | No | Whether to render days from previous and next months to fill the full grid, as `outsideMonth` days that are selected like any day. If false, the overflow cells are empty, with `data-empty`. |
| `format` | `Intl.DateTimeFormatOptions['day']` | `"numeric"` | No | Display format of the day (Intl.DateTimeFormat). Example: "numeric", "2-digit". |
| `weekStartsOn` | `0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6` | — | No | Defines the first day of the week. 0 = Sunday, 1 = Monday, … 6 = Saturday. Defaults to the first day of the week of the locale. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:DayPickerScrollerLayout:end -->

## Types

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

## State Model

- Selection state is inherited from `Grid`.
- Cells are keyed by `YYYY-MM-DD` days; `value`, `min`, `max`, `disabledDates`, `focusedDate`, and `today` use the same strings. Like in a native date input, `''` is an empty date: nothing selected in `'single'` mode and an unset bound of a `'range'` `[start, end]` tuple; `Grid` keeps `null` for its generic keys.
- A cell with its own `disabled`, like a date of `disabledDates`, gets `aria-disabled`, cannot be picked, and is skipped by the keyboard.
- Days of other months shown by `includeOverflowDays` are `outsideMonth` items with `data-outside-month`: selected by a click like any day, unavailable only by `disabledDates`, `min`, `max`, or their own `disabled`. A click shows their month and moves the focus there; the keyboard and the tab stop stay on the days of the month, so a day shown by two layouts is focused in the layout of its own month.
- Without `includeOverflowDays` the cells around the month are empty, with `data-empty` and without `aria-selected` or `aria-disabled`. A range or a week that goes on into another month runs its `data-range="between"` band over the empty cells of the row, to its end or from its start; a range that ends on the last day of a month still ends there.
- The picker shows the month of the focused day: `focusedDate`, otherwise `defaultFocusedDate`, otherwise the first selected day, otherwise `today`. Moving to another month, with the keyboard or a scroller, changes the focused day and fires `onChangeFocusedDate`.
- The tab stop is the focused day when it can be focused (in `min`–`max` and not disabled); otherwise the selected day or today in the shown month; otherwise the first available day of the month.
- `today` defaults to the date of the device, read after hydration: the server and the first client render have no today, so without `today`, `defaultFocusedDate`, or a selection the grid has no days until hydration. Pass `today` or `defaultFocusedDate` to render a month on the server.
- `locale` defaults to `"en-US"`, not to the runtime locale, so the server and the client agree.
- The root provides `value` and `focusedDate`, controlled or not, the shown `month` (its first day), `selection`, `readOnly`, `min`, `max`, `today`, `calendar`, `locale`, `size`, and `variant` through `useDayPickerContext`; `month` is `undefined` until the focused day is known. Its `changeValue(value)` and `changeFocusedDate(date)` work like the parent changing a controlled `value` or `focusedDate`: an uncontrolled picker takes the new value and calls `onChangeValue` or `onChangeFocusedDate`; a controlled one only calls the callback, and the parent decides. Like a native property setter, they fire no DOM events.
- `createDayPickerGrid({ month, calendar, rows, offset, includeOverflowDays, weekStartsOn })` returns rows of `{ col, date, day, inCurrentMonth }`.
- Scroller pages are calendar months counted from `referenceMonth` (`useDayPickerScrollerContext`), the month of the first focused day of the picker. `DayPickerScroller` has no `defaultMonth`: it follows the month of the focused day, and a swipe to another month moves the focused day to the same day of that month. `onChangePeriod` receives the first day of the month scrolled into view.
- Children of `DayPickerLayout` and `DayPickerScrollerLayout` are the template of a cell, rendered once per day inside a cell context. The children are required, usually `<DayPickerCell />`, which shows the formatted label.
- `useDayPickerCellContext()` returns `{ date, fields, label, inMonth, isToday }`; `date` is `undefined` for an empty overflow cell. Take day numbers from `label` or `fields`, never from the ISO `date` string.
- `locale` and `calendar` are root props; the layouts accept their own `locale` override.
- With `granularity='week'`, a week starts on the first day of the week of the root `locale`; keep the `locale` and `weekStartsOn` of the layouts at their defaults so the rows match the weeks.
