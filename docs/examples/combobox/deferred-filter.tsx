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
