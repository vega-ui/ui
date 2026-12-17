import { Fieldset, FieldsetHeader, FieldsetLegend, Icon, Text, TextField, TextFieldInput } from '@vega-ui/react';
import { CreditCardIcon, LockIcon } from '@vega-ui/icons';
import { Field, FieldControl } from '../Field';
import { formatCardNumber, formatCvc, formatExpiry, type StepProps } from './form';

export function PaymentStep({ id, form, errors, onChange }: StepProps) {
  return (
    <Fieldset className='storeFieldset' aria-describedby={`${id}-secure`}>
      <FieldsetLegend className='storeLegend'>Payment</FieldsetLegend>
      <FieldsetHeader>
        <Text id={`${id}-secure`} textStyle='body-sm' className='storeMuted storeSecure'>
          <Icon size='xs' aria-hidden><LockIcon /></Icon>
          Card details are encrypted and never stored on our servers.
        </Text>
      </FieldsetHeader>
      <div className='storeFormGrid'>
        <Field id={`${id}-card`} label='Card number' error={errors.cardNumber} className='storeSpan'>
          <TextField size='sm'>
            <Icon size='xs' aria-hidden className='storeFieldIcon'><CreditCardIcon /></Icon>
            <FieldControl>
              <TextFieldInput
                name='cardNumber'
                autoComplete='cc-number'
                inputMode='numeric'
                placeholder='1234 1234 1234 1234'
                className='storeAmount'
                value={form.cardNumber}
                onChange={(event) => onChange({ cardNumber: formatCardNumber(event.target.value) })}
              />
            </FieldControl>
          </TextField>
        </Field>
        <Field id={`${id}-card-name`} label='Name on card' error={errors.cardName} className='storeSpan'>
          <TextField size='sm'>
            <FieldControl>
              <TextFieldInput name='cardName' autoComplete='cc-name' value={form.cardName} onChange={(event) => onChange({ cardName: event.target.value })} />
            </FieldControl>
          </TextField>
        </Field>
        <Field id={`${id}-expiry`} label='Expiry' error={errors.expiry}>
          <TextField size='sm'>
            <FieldControl>
              <TextFieldInput
                name='expiry'
                autoComplete='cc-exp'
                inputMode='numeric'
                placeholder='MM / YY'
                value={form.expiry}
                onChange={(event) => onChange({ expiry: formatExpiry(event.target.value) })}
              />
            </FieldControl>
          </TextField>
        </Field>
        <Field id={`${id}-cvc`} label='Security code' error={errors.cvc}>
          <TextField size='sm'>
            <FieldControl>
              <TextFieldInput
                name='cvc'
                autoComplete='cc-csc'
                inputMode='numeric'
                placeholder='CVC'
                value={form.cvc}
                onChange={(event) => onChange({ cvc: formatCvc(event.target.value) })}
              />
            </FieldControl>
          </TextField>
        </Field>
      </div>
    </Fieldset>
  );
}
