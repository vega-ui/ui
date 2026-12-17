import { Label, NumberField, NumberFieldInput, Text } from '@vega-ui/react';
import { getNumberSeparators } from '@vega-ui/i18n';
import { useId, useState } from 'react';

export const locales = ['en-US', 'de-DE', 'ru-RU', 'de-CH'];

export default function LocaleSeparators({ locale = 'en-US' }: { locale?: string }) {
  const id = useId();
  const { decimal, group } = getNumberSeparators(locale);
  const [amount, setAmount] = useState(1234.5);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 240 }}>
      <Label htmlFor={id}>Invoice amount</Label>
      <NumberField
        min={0}
        minimumFractionDigits={2}
        decimalSeparator={decimal}
        groupSeparator={group}
        value={amount}
        onChangeValue={setAmount}
      >
        <NumberFieldInput id={id} aria-describedby={`${id}-value`} />
      </NumberField>
      <Text id={`${id}-value`} textStyle='body-sm' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>
        Value: {Number.isNaN(amount) ? 'empty' : amount}
      </Text>
    </div>
  );
}
