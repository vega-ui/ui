import { useState } from 'react';
import { Combobox, ComboboxIcon, ComboboxInput, ComboboxListbox, ComboboxTrigger, ListboxOption, TextField } from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';
import { COUNTRIES, type CountryCode } from '../data';
import { FieldControl } from './Field';

const nameOf = (code: CountryCode | null) => COUNTRIES.find((country) => country.code === code)?.name ?? '';

interface CountryComboboxProps {
  value: CountryCode | null
  onChangeValue(value: CountryCode | null): void
}

export function CountryCombobox({ value, onChangeValue }: CountryComboboxProps) {
  const [text, setText] = useState(nameOf(value));
  const needle = text.trim().toLocaleLowerCase();
  const exact = nameOf(value).toLocaleLowerCase() === needle;
  const matches = exact ? COUNTRIES : COUNTRIES.filter((country) => country.name.toLocaleLowerCase().includes(needle));

  const pick = (code: CountryCode | null) => {
    onChangeValue(code);
    if (code !== null) setText(nameOf(code));
  };

  return (
    <Combobox<CountryCode> size='sm' value={value} onChangeValue={pick}>
      <TextField size='sm'>
        <FieldControl>
          <ComboboxInput
            autoComplete='shipping country-name'
            placeholder='Start typing a country'
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </FieldControl>
        <ComboboxTrigger square aria-label='Show countries'>
          <ComboboxIcon><ChevronDownIcon /></ComboboxIcon>
        </ComboboxTrigger>
      </TextField>
      <ComboboxListbox aria-label='Countries'>
        {matches.map((country) => <ListboxOption key={country.code} value={country.code}>{country.name}</ListboxOption>)}
      </ComboboxListbox>
    </Combobox>
  );
}
