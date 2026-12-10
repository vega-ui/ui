---
"@vega-ui/react": major
"@vega-ui/core": minor
"@vega-ui/widgets": minor
---

Every exported `use…Context()` hook follows one rule: a root gives the resolved values of its props under the same names, uncontrolled state and defaults included, and a `changeX()` for every value it owns; a generated item (cell, option, thumb, page, toast) gives its data. `changeX()` works like a parent changing the controlled prop: an uncontrolled component takes the value and reacts to it, as a dialog plays its exit, and reports `onChangeX`; a controlled one only reports `onChangeX`, and the parent decides. No DOM event fires, as with a native property setter. So a part of yours, like a "Today" button in a `Calendar` or a "Clear" button in a `Select`, works in any instance, controlled or not.

- **Breaking:** no hook returns the widget `handle`, ids, refs, anchor names or other internals any more. What replaces them:
  - `useAccordionContext()`: `{ opened, multiple, size, changeOpened }`; `useAccordionItemContext()`: `{ value, open, size, changeOpen }`
  - `useCollapsibleContext()`, `useDialogContext()`: `{ open, changeOpen }`; `useDrawerContext()`: `{ open, position, changeOpen }`; `useSheetContext()`: `{ open, activeSnapPoint, changeOpen, changeActiveSnapPoint }`
  - `usePopoverContext()`: `{ open, placement, role, changeOpen }`, `close()` → `changeOpen(false)`; `useTooltipContext()`: `{ open, placement, changeOpen }`
  - `useSelectContext()`: `selected` → `value`, plus `open`, `disabled`, `readOnly`, `size`, `variant`, `changeValue`, `changeOpen`; `useComboboxContext()`: `{ value, open, disabled, readOnly, size, autocomplete, changeValue, changeOpen }`; `useListboxContext()`: `{ value, multiple, disabled, size, changeValue }`
  - `useNumberFieldContext()`: `{ value, min, max, step, disabled, size, changeValue }`, `isMin` / `isMax` removed; `usePhoneFieldContext()`: `{ value, country, disabled, changeValue, changeCountry }`; `usePinFieldContext()`: `{ value, maxLength, placeholder, disabled, size, changeValue }`; `usePasswordFieldContext()`: `{ shown, disabled, changeShown }`
  - `useSliderContext()`: `values` → `value`, plus `min`, `max`, `step`, `orientation`, `disabled`, `name`, `size`, `variant`, `changeValue`; `useSliderThumbContext()`: `{ index, value }`, `low` / `high` removed
  - `usePageControlContext()`: `{ active, size, changeActive }`; `useSnapScrollerContext()`: `{ orientation }`
  - `useCalendarContext()`: `{ value, focusedDate, view, selection, min, max, disabled, readOnly, today, calendar, locale, size, variant, changeValue, changeFocusedDate, changeView, prev, next }`; `headingId`, `toggleView` and `closeView` removed, use `changeView()`
  - `useDayPickerContext()`, `useMonthPickerContext()`, `useYearPickerContext()`: `{ value, focusedDate, month or year, selection, readOnly, min, max, calendar, locale, size, variant, changeValue, changeFocusedDate }`, `today` on `DayPicker`; `anchor`, `show`, `pages` and `period` removed
  - `useSegmentedControlContext()`: `{ name, disabled, size, variant }`; the value stays on the native radios, as in a radio group
  - `useToastContext()`: `close()` removed, close with `ToastClose` or `queue.close(key)`
  - the cell contexts of the pickers and `Calendar` and `useCalendarWeekdayContext()`: `col` removed
- `useAlertContext()` gives `appearance` too; `useAvatarStackContext()`, `useCheckboxContext()`, `usePaginationContext()` and `useTableContext()` give the resolved `size`, `variant` or `dataAlign` instead of `undefined`.
- Every hook exports its return type, like `SelectContextState`.
- `Calendar` keeps its value in its widget and hands it to its views, so `useCalendarContext().value` is the selected date in either mode.
- `@vega-ui/core`: `WidgetInstance.change(name, value)` changes an owned value from outside as a parent would.
- `@vega-ui/widgets`: the calendar widget owns `value` (`CalendarValue`, `valueOf`); period pickers expose `emptyOptions`; `ListboxState['options']` may carry `value`.
