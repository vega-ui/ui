# @vega-ui/i18n

## 3.0.0

### Major Changes

- 1af9fda: `Calendar`, the pickers and the date fields work in any calendar system

  New package `@vega-ui/i18n` with no knowledge of the components; every function that needs a calendar takes it as the first argument:

  - the `CalendarSystem` adapter interface, the `GregorianCalendar` class (extendable with `super`, methods bound to the instance) and its shared instance `gregorianCalendar`; `createCalendarSystem(identifier)`, any other calendar built into `Intl` (Persian, Hebrew, Japanese, Buddhist, Islamic, Chinese…) with no dependencies: months numbered from the start of the year (13 in a Hebrew leap year), `Intl` era names, a year that ends with an era keeps only its own months, a year past the end of an era is clamped to its last year, an unknown era throws a `RangeError`; custom calendars plug in through the interface
  - calendar-aware helpers over `YYYY-MM-DD` strings: `addCalendarMonths`, `addCalendarYears`, `getCalendarMonthStart` / `End`, `getCalendarYearStart` / `End`, `getCalendarMonthsDistance`, `getCalendarYearsDistance`, `getCalendarMonthsOfYear` (in a year where a Japanese era changes, each era year has only its own months), `getSameDayInCalendarMonth`, `getSameMonthInCalendarYear`, `isSameCalendarMonth`, and the calendar-neutral `DAYS_IN_WEEK`, `addISODays`, `getISOWeekday`, `isoDateToUTC`, `utcToISODate`, `padDatePart`; like `<input type="date">` they cover the years 0001–9999 and throw a `RangeError` outside them
  - locale helpers: `getDefaultLocale()`, the runtime locale `Intl` uses by default, and `getFirstDayOfWeek`, `getWeekDayNames`, `getDateFormat`, moved from `@vega-ui/utils`: they take the locales argument of `Intl` and default to the runtime locale instead of `en-US`; `getDateFormat` takes the calendar system first and returns a Unicode date pattern with the literals of the locale, ready for `format` (`dd.MM.yyyy`, `MM/dd/yyyy`, `yyyy. MM. dd.` instead of `DD.MM.YYYY`), describes the numeric fields, leaves out eras and bidi marks (`ar-SA` gives `/`, not `\u200F/`), and uses the Gregorian order of the locale for calendars that name their months (Hebrew, Chinese); new `toLatinDigits`
  - `Intl` formatting: `formatCalendarDate`, `formatCalendarDay` (bare day numbers, `15` rather than `15日`), `createCalendarDateFormatter` / `createCalendarDayFormatter` (one `Intl.DateTimeFormat` reused for many days; the day, month and year grids create one per layout instead of one per cell)

  `@vega-ui/utils` (now depends on `@vega-ui/i18n`):

  - typed entry of the date fields over a calendar system, `formatTemplateDate`, `parseTemplateDate`, `parseTemplateRange`, `normalizeTemplateDate`, `stepTimeSegment` and `getTimeSegmentStep` (time only, no calendar; `step` in seconds, as in a native time input) and `getDateTemplate` (the field template of a Unicode date and time pattern, literals kept: `dd.MM.yyyy, HH:mm` → `dd.mm.yyyy, HH:MM`); new `getISODatePart` / `getISOTimePart`, the date and time parts of an ISO date time; `snapToStep(value, { min, max, step })`, the step grid of `<input type="range">`

  `Calendar`, `DateField`, `DateTimeField`, `DateRangeField`, `DayPicker`, `MonthPicker`, `YearPicker`:

  - new `calendar` and `locale` props on the root, applied to every part (labels, weekday names, week start, day, month and year grids); defaults are the Gregorian calendar and `en-US`. There is no global provider: for app-wide settings, wrap the component (`<Calendar locale={appLocale} {...props} />`). Values stay ISO strings in every calendar
  - `Calendar` sets `lang` on its root when `locale` is given
  - PageUp / PageDown move focus to the same day of the previous / next month, Shift+PageUp / Shift+PageDown to the same day of the previous / next year (WAI-ARIA date picker pattern)

  `Calendar` composition (breaking), one part per view:

  - removed `CalendarDayPicker` and its `Item` / `Row` / `RowGroup` / `Scroller` / `ScrollerContent` / `ScrollerLayout`, `CalendarMonthPicker` and its `Item` / `Row` / `RowGroup` / `Layout`, `CalendarYearPicker` and its `Item` / `Row` / `RowGroup` / `Scroller` / `ScrollerContent` / `ScrollerLayout`, `CalendarMonthPickerButton`, `CalendarYearPickerButton`, `CalendarPickerButtonGroup`, `CalendarPrevYearGroupButton`, `CalendarNextYearGroupButton`, `CalendarWeekLabel`, `CalendarWeekLabels`
  - new `CalendarDays`, the day view, holding `CalendarWeekdays` (weekday names in the calendar's locale, `format`) and the day grid of `DayPicker`: `DayPickerLayout` right in `CalendarDays`, or `DayPickerScrollerLayout` in `CalendarDaysScroller` > `DayPickerScrollerContent` to swipe between months; `CalendarMonths`, the month view, holding `MonthPickerLayout`; `CalendarYears`, the year view, holding `YearPickerLayout` right in it, or `YearPickerScrollerLayout` in `CalendarYearsScroller` > `YearPickerScrollerContent` to swipe between pages. The views are the pickers with the state of the root, so their grids and cells are the picker parts
  - weekdays and cells are customized with template children, no render functions: the children of `CalendarWeekdays` and of the picker layouts render once per weekday or cell, read it with `useCalendarWeekdayContext()` (`weekday` as in `Date#getDay()`, `label`) / `useDayPickerCellContext()` / `useMonthPickerCellContext()` / `useYearPickerCellContext()` (ISO date, fields in the calendar system, formatted label) and render `CalendarWeekday` / `DayPickerCell` / `MonthPickerCell` / `YearPickerCell`; the template is required, there is no implicit default cell
  - `CalendarViewButton view='month' | 'year'` replaces the month and year picker buttons and their group; put the buttons in `CalendarHeading`
  - `CalendarPrevButton` / `CalendarNextButton` follow the view: months in the days, pages of years in the years
  - the views take only HTML attributes and their grids only display options; the focused day, selection, disabled dates, locale and calendar come from the `Calendar` root
  - `CalendarMonthLabel` / `CalendarYearLabel` drop `locale`: every part uses the locale of the `Calendar`
  - `picker` / `defaultPicker` / `onChangePicker` → `view` / `defaultView` / `onChangeView`; type `CalendarPicker` → `CalendarView`

  Date fields:

  - digits of any numbering system are accepted while typing (`٠٥.٠١.٢٠٢٦`, `۱۴۰۵/۰۱/۰۱`) and written as Latin digits
  - typing is validated in the calendar system: the day is clamped to the length of the month (`31.02.2026` → `28.02.2026`), a digit that cannot start a segment is zero-padded (`4` → `04`)
  - `DateRangeField` swaps a range typed in reverse; `DateTimeField` steps the time segment under the caret with ArrowUp / ArrowDown by the step of that segment
  - clearing the text or leaving it incomplete clears the calendar selection, and `form.reset()` re-syncs the calendar
  - `DateRangeField`'s default `rangeSeparator` (an en dash between non-breaking spaces) is documented accurately

  `DayPicker`, `MonthPicker`, `YearPicker` (breaking):

  - cells are keyed by ISO strings (`YYYY-MM-DD`, the first day of the month / year for the month and year pickers) instead of timestamps and numbers
  - `DayPicker`: `year` / `month` numbers removed (the picker shows the month of `focusedDate`), `calendar` added; `DayPickerLayout` takes `month` (any day of the month as `YYYY-MM-DD`) instead of `year` / `month` numbers; `DayPickerScroller` drops `referenceDate`, `defaultYear`, `defaultMonth`, `getIndexByDate` and `getDateByIndex`, and `onChangePeriod(month)` reports the first day of the month as `YYYY-MM-DD` instead of `year` and `month` numbers; `useDayPickerScrollerContext()` gives `referenceMonth` (`YYYY-MM-DD`) instead of `referenceDate`; `DayPickerLayout` / `createDayPickerGrid` `offset` is only the page index that keeps row indexes unique (the month comes from `month`, no longer shifted by `offset`); `DayPickerLayout` / `createDayPickerGrid` drop `cols` (the week has seven days in every calendar; other values broke the grid); `createDayPickerGrid({ month, calendar, offset, … })` returns `{ col, date, day, inCurrentMonth }`; `getIndexByDate` / `getDateByIndex` removed
  - `MonthPicker`: `calendar` added; `createMonthPickerGrid({ year, calendar, cols })` derives the rows, so years with 13 months fit; `MonthPickerLayout` drops `rows` / `start`; new `useMonthPickerContext`
  - `YearPicker`: `year` number removed (the picker shows the page of `focusedDate`), `calendar` added; `createYearPickerGrid` and `YearPickerLayout` take `start` as `YYYY-MM-DD`; `YearPickerScroller` drops `referenceYear`, `defaultYear` and `getIndexByYear`; `useYearPickerScrollerContext` removed
  - `DayPickerLayout`, `MonthPickerLayout`, `YearPickerLayout` (and the scroller layouts) require the same template children (`<DayPickerCell />`, …); new `DayPickerCell`, `MonthPickerCell`, `YearPickerCell` and `useDayPickerCellContext`, `useMonthPickerCellContext`, `useYearPickerCellContext`
  - `Grid` ignores key presses whose default was already prevented
  - in range mode the bounds are always reported in order (`[start, end]`, `start` not after `end`), also when the range is picked backwards; the same holds for `Calendar`'s `onChangeValue`
  - `YearPickerScroller` reports the page in view with `onChangePeriod(year)`, like `DayPickerScroller`

  Right-to-left:

  - the calendars and pickers follow the inherited text direction (`dir` on the page, an ancestor or the component), like native elements: the grids run right to left, ArrowLeft / ArrowRight are mirrored, range ends are rounded on the correct side, and swiping and the scrollers page in the right direction

  Fixes:

  - `Calendar` without `selection` is typed as single selection, so `onChangeValue={setState}` with `useState<string>` type-checks
  - `getFirstDayOfWeek` (now in `@vega-ui/i18n`) reads `Intl.Locale` week info correctly (`getWeekInfo()` or `weekInfo`, Sunday = 7) and falls back to the region of the locale (`fa-IR` → Saturday, `pt-BR` → Sunday) when the runtime has no week info
  - `NumberField`, `PhoneField`, `PinField`: after `form.reset()` the − / + buttons, the detected country and the PIN slots match the restored value
  - `IndexedSnapScroller` (and every calendar scroller built on it) no longer moves pages under an ongoing scroll: it appends pages while a scroll reaches the end and re-centers the window once the scroll settles, so swiping to the edge in WebKit and Firefox no longer jumps two pages further (e.g. December → February) and fast swipes keep going; `onOffset(-1)` now fires when the scroll settles on the first page
  - `IndexedSnapScroller` keeps a scroll made right after a snap settles instead of jumping back a page (seen with fast swipes on a busy page)
  - `IndexedSnapScroller` re-syncs to a controlled `index` only when that prop changes, so it no longer jumps back to that index after the user scrolls away
  - `Calendar` month and year arrows no longer stop working after a few clicks: each click moves one page from the page the scroll is already heading to (clicks during a smooth scroll were lost in Firefox), the window grows when the target is outside it, and focus keeps the same day across quick month changes
  - `Slider` steps like `<input type="range">`: steps count from `min` (`min={1} step={2}` gives 1, 3, 5…), the arrow keys stop at `min` and, like End, at the last step that fits in `max`, and fractional steps keep their precision (`0.3`, not `0.30000000000000004`)

  Removed unused APIs (breaking):

  - `@vega-ui/react`: `useMonthPickerScrollerContext` (an alias of `useIndexedSnapScrollerContext`; `MonthPicker` has no scroller)
  - `@vega-ui/utils`: `formatDay`, `formatMonth`, `formatYear` (Gregorian-only; use `formatCalendarDate` / `formatCalendarDay` from `@vega-ui/i18n`), `isEqualDates`, `getClampedDate`, `capitalize`, `uncapitalize`; `getFirstDayOfWeek`, `getWeekDayNames`, `getDateFormat` moved to `@vega-ui/i18n`; `getDateSeparator` is removed, the separators come with the pattern of `getDateFormat`

### Minor Changes

- a744902: `Calendar` takes `granularity='week'` and `DayPicker` takes `granularity`, `'day'` or `'week'`: with `'week'` a pick selects the row of the picked day. The value is the `YYYY-MM-DD` first day of the week, which follows `locale`; all days of the week are selected and marked with `data-range`, `disabledDates` is checked against the first day of each week, and the weeks that hold `min` and `max` can be picked whole. The days stay the base view, the arrows move by days, and `selection='multiple'` and `'range'` work on whole weeks.

  The `grid` widget takes `unitOf`, the key a cell selects, and marks the cells of a selected unit with `data-range`; the `selection` fragment of core takes the matching `unit` option. `@vega-ui/i18n` exports `getISOWeekStart`, the first day of the week of an ISO day for a given first weekday.

- f635666: New `FileField`, `FileFieldTrigger` and `FileFieldInput`: the native `<input type="file">` with a trigger you style. `FileFieldInput` is the real input, visually hidden inside `FileFieldTrigger`, a `<label>` that looks like a `Button`: a click opens the browser picker without a script, the input is the one Tab stop, takes `capture`, `required` and `name`, submits its files with the form and takes the focus when a required field blocks the submit. `FileField` takes `accept`, `multiple` and `disabled` for the input and every other part, and reports the files of the input with `onChangeFiles`, also with none when a form reset empties it. `FileFieldValue` shows the names of the files or its `placeholder`, like the text next to a native file input, marked with `data-placeholder`, and dims with `data-disabled` in a disabled field, and `FileFieldClear` empties the input and is `hidden` while it is empty. Inside a `TextField` the trigger, the value and the clear button take the size of the field, so a file input stands in a form like the other fields; a trigger that is a direct child of `FileField` gets an error outline with `:user-invalid`.

  New `FileTarget` takes files dropped on it or pasted while the focus is inside it, and draws nothing of its own, so any element, a chat window or the preview of an avatar, becomes a target. It accepts the files its `accept` and `multiple` allow with `onAcceptFiles` and reports the rest with `onRejectFiles`; while files are dragged over it, it marks itself with `data-dragging` when it can take them and with `data-rejecting` when it cannot, and with `data-disabled` while it is disabled, and the pointer shows whether a drop is allowed. A paste of text inside it pastes as usual. It knows nothing of a `FileField`: the new `FileFieldTarget` is the target of a field, which takes the `accept`, `multiple` and `disabled` of its `FileField` and puts the files it accepts into the input, with `input` and `change` events.

  New `Attachment`, `AttachmentThumbnail` and `AttachmentImage` show one file, chosen by the user or stored on a server: the thumbnail shows its children, such as an icon, and an `AttachmentImage` inside it covers them with the image of a `file` or of a `src` once the image loads, so a file that is not an image, a slow image and a broken one keep the icon. A row rendered as a link or a button with `asChild` shows hover, pressed and focus states. An upload in progress, a failed one and the actions on a file are your markup, with `aria-busy`, `aria-invalid`, a `Progress` and `Button`s.

  The core reads the files of a file input into the `files` of its `text.change`, reports drags of files over a part as `fileDrag.enter`, `fileDrag.over`, `fileDrag.leave` and `fileDrag.drop`, once per part across its children, and a paste of files as `clipboard.paste`; a drag the widget keeps shows the pointer of a refused drop. The new action `act.setFiles(part, files)` writes files into a file input. The new `file-field` and `file-target` widgets hold this logic. `@vega-ui/hooks` adds `useObjectUrl(blob)`, an object URL of a file revoked when the file changes or the component unmounts, and `@vega-ui/i18n` adds `formatFileSize(bytes, locale)`, which names a size like `1.2 MB` in the given locale. A `Button` with `asChild` looks disabled with `data-disabled="true"` as well as `aria-disabled="true"`, for elements that cannot be disabled, like a `<label>`. A `TextField` no longer draws its focus outline for a file input inside it, whose trigger shows the focus.

- a876533: `@vega-ui/i18n` has the `PhoneNumbering` adapter for phone numbers: `format` formats an international number as it is typed, `parse` reads its calling code, national number and country (a number without `+` as a number of a given country, without its national prefix), `getLength` checks its length against its country, and `getCallingCode` returns the calling code of a country. The default `phoneNumbering` runs on `libphonenumber-js/min`, now a dependency of `@vega-ui/i18n`. `PhoneCountry` is the ISO 3166-1 alpha-2 code of a country, the same as `CountryCode` of `libphonenumber-js`.

  `PhoneField` reads, checks and formats numbers through the new `numbering` prop, `phoneNumbering` by default: another engine replaces libphonenumber with an object of the same four methods. `country`, `defaultCountry` and `onChangeCountry` are typed with `PhoneCountry` from `@vega-ui/i18n`.

### Patch Changes

- 5d2c9bd: The packages are built for ES2022 instead of ES2020, so class fields and other syntax ship as written instead of transpiled: `Toggle` takes 9.2 KB gzip instead of 9.5, `Select` 20.3 instead of 20.7 and `Calendar` 32.1 instead of 32.8. Every browser that supports the components already supports ES2022. The CSS output does not change.
- 2f319b8: The packages no longer ship source maps, which halves what an install downloads: `@vega-ui/react` packs to 252 KB instead of 466 KB, `@vega-ui/widgets` to 91 KB instead of 263 KB and `@vega-ui/icons` to 384 KB instead of 788 KB. The published JavaScript stays unminified and readable.
