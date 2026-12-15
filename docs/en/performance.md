# Performance

Vega UI renders native elements and moves the active option of a list without rendering the options again, so a form or a settings page with a few hundred controls needs no tuning. The cost grows with the data: a list with thousands of options or a table with thousands of rows. How much of it to render is the app's decision, and this page gives the numbers to make it.

The numbers were measured in Chromium on a laptop, and with the CPU slowed down 6 times, which is close to a mid-range phone. A frame at 60 Hz is 16 ms; work longer than that is a visible pause.

## Long Lists Of Options

`Listbox`, `Select` and `Combobox` render every option. Arrow keys, typeahead, `Ctrl+A` and the hidden native `<select>` all work on the rendered options, and the components do not virtualize them. Mounting a list costs:

| Options | `Listbox`, laptop | `Listbox`, 6× slower | `Select` popup, laptop | `Select` popup, 6× slower |
| --- | --- | --- | --- | --- |
| 1 000 | 15 ms | 43 ms | 10 ms | 35 ms |
| 10 000 | 169 ms | 997 ms | 147 ms | 867 ms |

A thousand options is a short pause on a phone. Ten thousand is a second, and nobody scrolls through them anyway. For a long list, use a `Combobox` and render only the first matches of the query.

## Filtering A Combobox

The app filters the options of a `Combobox`, so every keystroke renders the list again. With a thousand matches that is 30 ms on a slow phone, longer than a frame, and the letters lag behind the fingers. Two things keep typing smooth:

- render a limited number of matches, and tell how many there are in a status
- filter by `useDeferredValue(query)` instead of `query`: React updates the input at once and renders the list after it, dropping the renders a newer keystroke has made stale

<!-- example: combobox/deferred-filter.tsx -->
```tsx
import { Combobox, ComboboxInput, ComboboxListbox, HelperText, Label, ListboxOption, TextField } from '@vega-ui/react';
import { useDeferredValue, useId, useState } from 'react';

const timeZones = Intl.supportedValuesOf('timeZone');
const LIMIT = 50;

export default function DeferredFilter() {
  const id = useId();
  const statusId = `${id}-status`;
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const normalized = deferredQuery.trim().toLowerCase().replaceAll(' ', '_');
  const matches = timeZones.filter((timeZone) => timeZone.toLowerCase().includes(normalized));
  const shown = matches.slice(0, LIMIT);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)', width: '100%', maxWidth: 280 }}>
      <Label htmlFor={id}>Time zone</Label>
      <Combobox>
        <TextField>
          <ComboboxInput
            id={id}
            placeholder='Search time zones'
            aria-describedby={statusId}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </TextField>
        <ComboboxListbox aria-label='Time zones'>
          {shown.map((timeZone) => (
            <ListboxOption key={timeZone} value={timeZone} label={timeZone.replaceAll('_', ' ')}>
              {timeZone.replaceAll('_', ' ')}
            </ListboxOption>
          ))}
        </ComboboxListbox>
      </Combobox>
      <HelperText id={statusId} role='status'>
        {matches.length > LIMIT ? `Showing ${LIMIT} of ${matches.length}. Keep typing to narrow the list.` : `${matches.length} of ${timeZones.length} time zones match.`}
      </HelperText>
    </div>
  );
}
```
<!-- /example -->

The input keeps the text the user typed, so it stays the urgent update; only the list reads the deferred query.

## Tables

`Table` renders a plain `<table>`: 21 ms for 1 000 rows on a laptop and 102 ms at 6× slower, close to the same markup without the library (19 and 82 ms). The cost of a row is what its cells hold. A `Checkbox` costs 22 ms per 1 000 on a laptop and 101 ms at 6× slower, and a closed `Menu` per row, the most expensive part of a row, 74 and 415 ms.

Split long tables into pages with [Pagination](./components/pagination/index.md). 100 rows with a `Checkbox` and a `Menu` each take about 12 ms on a laptop, below a frame, and about 60 ms at 6× slower, a short pause on a page switch.

## Bundle Size

The package is ES modules and marks only its CSS as having side effects, so a bundler keeps only the components an app imports from `@vega-ui/react`. Counted alone, a `Button` is about 1 KB of gzipped JavaScript, a date field about 26 KB with its date and locale logic, and `PhoneField` about 58 KB, most of it the phone number metadata of `libphonenumber-js`; components used together share their common code. Load a page with a `PhoneField` lazily, with `React.lazy` or a route split, when most pages do not have one.

The CSS of all components is 18 KB gzipped. To load only the styles of the components a page uses, import their files instead of `style.css`, as described in [Styles per component](./getting-started.md#styles-per-component).
