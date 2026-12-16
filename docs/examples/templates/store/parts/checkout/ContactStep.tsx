import {
  Fieldset,
  FieldsetLegend,
  PhoneField,
  PhoneFieldInput,
  PhoneFieldSelect,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';
import { COUNTRIES } from '../../data';
import { Field, FieldControl } from '../Field';
import type { StepProps } from './form';

export function ContactStep({ id, form, errors, onChange }: StepProps) {
  const changeCountry = (code: string) => {
    const country = COUNTRIES.find((item) => item.code === code);
    if (country) onChange({ phoneCountry: country.code });
  };

  return (
    <Fieldset className='storeFieldset'>
      <FieldsetLegend className='storeLegend'>Contact</FieldsetLegend>
      <div className='storeFormGrid'>
        <Field id={`${id}-email`} label='Email' error={errors.email} hint='We send the receipt and tracking here.'>
          <TextField size='sm'>
            <FieldControl>
              <TextFieldInput
                name='email'
                type='email'
                autoComplete='email'
                inputMode='email'
                value={form.email}
                onChange={(event) => onChange({ email: event.target.value })}
              />
            </FieldControl>
          </TextField>
        </Field>
        <Field id={`${id}-phone`} label='Phone' error={errors.phone} hint='Only for delivery questions.'>
          <PhoneField
            size='sm'
            value={form.phone}
            country={form.phoneCountry}
            onChangeValue={(phone) => onChange({ phone })}
            onChangeCountry={changeCountry}
          >
            <PhoneFieldSelect>
              <SelectCombobox aria-label='Country calling code'>
                <SelectValue>{form.phoneCountry}</SelectValue>
                <SelectIcon><ChevronDownIcon /></SelectIcon>
              </SelectCombobox>
              <SelectListbox>
                {COUNTRIES.map((country) => (
                  <SelectOption key={country.code} value={country.code} label={country.name}>
                    {country.name}
                  </SelectOption>
                ))}
              </SelectListbox>
            </PhoneFieldSelect>
            <FieldControl>
              <PhoneFieldInput name='phone' autoComplete='tel' />
            </FieldControl>
          </PhoneField>
        </Field>
      </div>
    </Fieldset>
  );
}
