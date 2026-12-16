import {
  PhoneField,
  PhoneFieldInput,
  PhoneFieldSelect,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
  type PhoneFieldProps,
} from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';

const countries = [
  { value: 'US', label: 'United States' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'DE', label: 'Germany' },
  { value: 'FR', label: 'France' },
  { value: 'ES', label: 'Spain' },
  { value: 'SE', label: 'Sweden' },
  { value: 'AE', label: 'United Arab Emirates' },
  { value: 'JP', label: 'Japan' },
];

interface PhoneInputProps extends PhoneFieldProps {
  name?: string
  invalid?: boolean
  describedBy?: string
}

export function PhoneInput({ id, name, invalid, describedBy, ...props }: PhoneInputProps) {
  return (
    <PhoneField size='sm' {...props}>
      <PhoneFieldSelect>
        <SelectCombobox aria-label='Country'>
          <SelectValue>{props.country}</SelectValue>
          <SelectIcon><ChevronDownIcon /></SelectIcon>
        </SelectCombobox>
        <SelectListbox>
          {countries.map((country) => <SelectOption key={country.value} value={country.value} label={country.label}>{country.value} · {country.label}</SelectOption>)}
        </SelectListbox>
      </PhoneFieldSelect>
      <PhoneFieldInput id={id} name={name} autoComplete='tel' aria-invalid={invalid} aria-describedby={describedBy} />
    </PhoneField>
  );
}
