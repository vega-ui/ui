import {
  Checkbox,
  CheckboxCard,
  CheckboxCardContent,
  CheckboxCardControl,
  CheckboxCardControlInput,
  CheckboxCardDescription,
  CheckboxCardTitle,
  CheckboxCheckedIcon,
  CheckboxIndicator,
  CheckboxInput,
  Fieldset,
  FieldsetLegend,
  Radio,
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { CheckIcon } from '@vega-ui/icons';
import { addWorkingDays, DELIVERY_METHODS, toIsoDate, type DeliveryMethod } from '../../data';
import { deliveryWindow, formatIsoDate, formatMoney, shippingFor } from '../../format';
import { CountryCombobox } from '../CountryCombobox';
import { DeliveryDateField } from '../DeliveryDateField';
import { Field, FieldControl } from '../Field';
import { methodOf, type CheckoutForm, type StepProps } from './form';

interface DeliveryStepProps extends StepProps {
  subtotal: number
}

interface TextInputProps {
  name: keyof CheckoutForm
  value: string
  autoComplete: string
  onChange(value: string): void
}

function TextInput({ name, value, autoComplete, onChange }: TextInputProps) {
  return (
    <TextField size='sm'>
      <FieldControl>
        <TextFieldInput name={name} autoComplete={autoComplete} value={value} onChange={(event) => onChange(event.target.value)} />
      </FieldControl>
    </TextField>
  );
}

export const earliestDate = (method: DeliveryMethod) => toIsoDate(addWorkingDays(new Date(), method.minDays));

export const latestDate = () => toIsoDate(addWorkingDays(new Date(), 30));

export function DeliveryStep({ id, form, errors, subtotal, onChange }: DeliveryStepProps) {
  const method = methodOf(form);
  const earliest = earliestDate(method);

  const changeMethod = (next: DeliveryMethod) => {
    const nextEarliest = earliestDate(next);
    if (form.date !== '' && form.date < nextEarliest) {
      onChange({ method: next.id, date: '' });
      return;
    }
    onChange({ method: next.id });
  };

  const priceOf = (option: DeliveryMethod) => {
    const price = shippingFor(option, subtotal);
    if (price === 0) return 'Free';
    return formatMoney(price);
  };

  return (
    <>
      <Fieldset className='storeFieldset'>
        <FieldsetLegend className='storeLegend'>Shipping address</FieldsetLegend>
        <div className='storeFormGrid'>
          <Field id={`${id}-country`} label='Country' error={errors.country} className='storeSpan'>
            <CountryCombobox value={form.country} onChangeValue={(country) => onChange({ country })} />
          </Field>
          <Field id={`${id}-name`} label='Full name' error={errors.name} className='storeSpan'>
            <TextInput name='name' autoComplete='shipping name' value={form.name} onChange={(name) => onChange({ name })} />
          </Field>
          <Field id={`${id}-line1`} label='Address' error={errors.line1}>
            <TextInput name='line1' autoComplete='shipping address-line1' value={form.line1} onChange={(line1) => onChange({ line1 })} />
          </Field>
          <Field id={`${id}-line2`} label='Apartment, suite (optional)'>
            <TextInput name='line2' autoComplete='shipping address-line2' value={form.line2} onChange={(line2) => onChange({ line2 })} />
          </Field>
          <Field id={`${id}-city`} label='City' error={errors.city}>
            <TextInput name='city' autoComplete='shipping address-level2' value={form.city} onChange={(city) => onChange({ city })} />
          </Field>
          <Field id={`${id}-postal`} label='Postal code' error={errors.postal}>
            <TextInput name='postal' autoComplete='shipping postal-code' value={form.postal} onChange={(postal) => onChange({ postal })} />
          </Field>
        </div>
        <Checkbox size='sm' className='storeCheckRow'>
          <CheckboxInput checked={form.billingSame} onChange={(event) => onChange({ billingSame: event.target.checked })} />
          <CheckboxIndicator>
            <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
          </CheckboxIndicator>
          Billing address is the same as shipping
        </Checkbox>
        {!form.billingSame && (
          <Field id={`${id}-billing`} label='Billing address' error={errors.billing}>
            <TextInput name='billing' autoComplete='billing street-address' value={form.billing} onChange={(billing) => onChange({ billing })} />
          </Field>
        )}
      </Fieldset>

      <Fieldset className='storeFieldset'>
        <FieldsetLegend className='storeLegend'>Delivery method</FieldsetLegend>
        <div className='storeMethods'>
          {DELIVERY_METHODS.map((option) => (
            <label key={option.id} className='storeMethod'>
              <Radio
                size='sm'
                name={`${id}-method`}
                value={option.id}
                checked={form.method === option.id}
                aria-describedby={`${id}-${option.id}-eta`}
                onChange={() => changeMethod(option)}
              />
              <span className='storeMethodText'>
                <Text textStyle='label'>{option.name}</Text>
                <Text id={`${id}-${option.id}-eta`} textStyle='body-sm' className='storeMuted'>{deliveryWindow(option)}</Text>
              </span>
              <Text textStyle='label' className='storeAmount'>{priceOf(option)}</Text>
            </label>
          ))}
        </div>
        <div className='storeExtras'>
          <CheckboxCard className='storeExtra'>
            <CheckboxCardContent>
              <CheckboxCardTitle>Gift wrap</CheckboxCardTitle>
              <CheckboxCardDescription>Recycled paper and a handwritten note. Free.</CheckboxCardDescription>
            </CheckboxCardContent>
            <CheckboxCardControl>
              <CheckboxCardControlInput checked={form.giftWrap} onChange={(event) => onChange({ giftWrap: event.target.checked })} />
              <CheckboxIndicator>
                <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
              </CheckboxIndicator>
            </CheckboxCardControl>
          </CheckboxCard>
          <CheckboxCard className='storeExtra'>
            <CheckboxCardContent>
              <CheckboxCardTitle>Leave at the door</CheckboxCardTitle>
              <CheckboxCardDescription>No signature needed. We send a photo on delivery.</CheckboxCardDescription>
            </CheckboxCardContent>
            <CheckboxCardControl>
              <CheckboxCardControlInput checked={form.leaveAtDoor} onChange={(event) => onChange({ leaveAtDoor: event.target.checked })} />
              <CheckboxIndicator>
                <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
              </CheckboxIndicator>
            </CheckboxCardControl>
          </CheckboxCard>
        </div>
        <Field
          id={`${id}-date`}
          label='Preferred delivery date (optional)'
          error={errors.date}
          hint={`Weekdays only, from ${formatIsoDate(earliest)}.`}
          className='storeDateWrap'
        >
          <DeliveryDateField value={form.date} min={earliest} max={latestDate()} onChangeValue={(date) => onChange({ date })} />
        </Field>
      </Fieldset>
    </>
  );
}
