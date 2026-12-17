import { useState } from 'react';
import {
  Combobox,
  ComboboxIcon,
  ComboboxInput,
  ComboboxListbox,
  ComboboxTrigger,
  ListboxOption,
  TextField,
} from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';

export interface ComboboxChoice {
  value: string
  label: string
}

interface SearchComboboxProps {
  id: string
  options: ComboboxChoice[]
  value: string
  onChangeValue(value: string): void
  placeholder: string
  triggerLabel: string
  listLabel: string
  invalid?: boolean
  describedBy?: string
}

const labelOf = (options: ComboboxChoice[], value: string) => options.find((option) => option.value === value)?.label ?? '';

export function SearchCombobox({ id, options, value, onChangeValue, placeholder, triggerLabel, listLabel, invalid, describedBy }: SearchComboboxProps) {
  const [query, setQuery] = useState(() => labelOf(options, value));
  const normalized = query.trim().toLowerCase();
  const selectedLabel = labelOf(options, value);
  const matches = normalized === '' || query === selectedLabel
    ? options
    : options.filter((option) => option.label.toLowerCase().includes(normalized));

  const choose = (next: string | null) => {
    onChangeValue(next ?? '');
    setQuery(labelOf(options, next ?? ''));
  };

  return (
    <Combobox size='sm' value={value === '' ? null : value} onChangeValue={choose}>
      <TextField size='sm'>
        <ComboboxInput
          id={id}
          placeholder={placeholder}
          value={query}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          onChange={(event) => setQuery(event.target.value)}
        />
        <ComboboxTrigger square aria-label={triggerLabel}>
          <ComboboxIcon><ChevronDownIcon /></ComboboxIcon>
        </ComboboxTrigger>
      </TextField>
      <ComboboxListbox aria-label={listLabel} className='workspaceListbox'>
        {matches.map((option) => <ListboxOption key={option.value} value={option.value}>{option.label}</ListboxOption>)}
      </ComboboxListbox>
    </Combobox>
  );
}
