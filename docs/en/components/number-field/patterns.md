# NumberField Patterns

## Quantity Stepper

When to use:

- a compact row needs exact quantity control

Composition notes:

- keep decrement and increment on opposite sides of the input
- set realistic `min` and `max`

Trade-offs:

- precise and compact
- denser than a simple text input

<!-- example: number-field/cart-line-items.tsx -->
```tsx
import {
  Icon,
  NumberField,
  NumberFieldDecrementButton,
  NumberFieldIncrementButton,
  NumberFieldInput,
  Text,
} from '@vega-ui/react';
import { MinusIcon, PlusIcon } from '@vega-ui/icons';
import { useState } from 'react';

interface LineItem {
  sku: string;
  name: string;
  price: number;
  quantity: number;
}

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export default function CartLineItems() {
  const [items, setItems] = useState<LineItem[]>([
    { sku: 'KB-01', name: 'Mechanical keyboard', price: 129, quantity: 1 },
    { sku: 'MS-02', name: 'Wireless mouse', price: 49, quantity: 2 },
    { sku: 'HB-07', name: 'USB-C hub, 7 ports', price: 64.9, quantity: 1 },
  ]);

  const changeQuantity = (sku: string, quantity: number) => {
    setItems((current) => current.map((item) => (item.sku === sku ? { ...item, quantity } : item)));
  };

  const total = items.reduce((sum, item) => {
    if (Number.isNaN(item.quantity)) return sum;
    return sum + item.price * item.quantity;
  }, 0);

  return (
    <div
      style={{
        display: 'grid',
        gap: 'var(--spacing-8)',
        width: '100%',
        padding: 'var(--spacing-8)',
        boxSizing: 'border-box',
        borderRadius: 'var(--radius-5)',
        border: '1px solid var(--separator-opaque)',
        background: 'var(--surface-primary)',
      }}
    >
      {items.map((item) => (
        <div key={item.sku} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 132px', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-1)', minWidth: 0 }}>
            <Text textStyle='body' style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</Text>
            <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>{currency.format(item.price)}</Text>
          </div>
          <NumberField size='sm' min={0} max={20} value={item.quantity} onChangeValue={(quantity) => changeQuantity(item.sku, quantity)}>
            <NumberFieldDecrementButton square aria-label={`Remove one ${item.name}`}><Icon><MinusIcon /></Icon></NumberFieldDecrementButton>
            <NumberFieldInput aria-label={`Quantity of ${item.name}`} />
            <NumberFieldIncrementButton square aria-label={`Add one ${item.name}`}><Icon><PlusIcon /></Icon></NumberFieldIncrementButton>
          </NumberField>
        </div>
      ))}
      <div
        role='status'
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          paddingBlockStart: 'var(--spacing-8)',
          borderBlockStart: '1px solid var(--separator-opaque)',
        }}
      >
        <Text textStyle='body' style={{ color: 'var(--label-secondary)' }}>Subtotal</Text>
        <Text textStyle='title-sm' style={{ fontVariantNumeric: 'tabular-nums' }}>{currency.format(total)}</Text>
      </div>
    </div>
  );
}
```
<!-- /example -->

## Decimal Adjustment

When to use:

- pricing, percentages, or measurements require small increments

Composition notes:

- set `step` and `maximumFractionDigits` intentionally
- test rounding behavior with real values

Trade-offs:

- precise
- more fragile than integer-only flows

<!-- example: number-field/discount-percentage.tsx -->
```tsx
import {
  Icon,
  Label,
  NumberField,
  NumberFieldDecrementButton,
  NumberFieldIncrementButton,
  NumberFieldInput,
  Text,
} from '@vega-ui/react';
import { MinusIcon, PlusIcon } from '@vega-ui/icons';
import { useId, useState } from 'react';

const LIST_PRICE = 1290;
export const locales = ['en-US', 'ru-RU', 'ar-EG', 'he-IL'];

export default function DiscountPercentage({ locale = 'en-US' }: { locale?: string }) {
  const currency = new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' });

  const id = useId();
  const [discount, setDiscount] = useState(12.5);
  const price = Number.isNaN(discount) ? LIST_PRICE : LIST_PRICE * (1 - discount / 100);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 260 }}>
      <Label htmlFor={id}>Discount</Label>
      <NumberField min={0} max={100} step={0.5} maximumFractionDigits={1} value={discount} onChangeValue={setDiscount}>
        <NumberFieldDecrementButton square aria-label='Decrease discount by 0.5%'><Icon><MinusIcon /></Icon></NumberFieldDecrementButton>
        <NumberFieldInput id={id} aria-describedby={`${id}-price`} />
        <Text textStyle='body' aria-hidden style={{ color: 'var(--label-secondary)' }}>%</Text>
        <NumberFieldIncrementButton square aria-label='Increase discount by 0.5%'><Icon><PlusIcon /></Icon></NumberFieldIncrementButton>
      </NumberField>
      <Text id={`${id}-price`} textStyle='body-sm' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>
        Annual plan: {currency.format(price)} instead of {currency.format(LIST_PRICE)}
      </Text>
    </div>
  );
}
```
<!-- /example -->

## Locale Separators

When to use:

- the app shows numbers the way a locale writes them: `1,234.50` in `en-US`, `1.234,50` in `de-DE`, `1 234,50` in `ru-RU`

Composition notes:

- pass `getNumberSeparators(locale)` from `@vega-ui/i18n` to `decimalSeparator` and `groupSeparator`
- the user types only digits and a decimal separator: the field inserts the group separators, and a dot or a comma that does not group the digits also starts the fraction
- `minimumFractionDigits` pads the fraction once the focus leaves, for amounts with cents
- `groupSeparator=''` turns grouping off, for years and IDs
- `value` and `onChangeValue` stay numbers in every locale

Trade-offs:

- familiar to the user in any locale
- `name` on `NumberFieldInput` submits the shown text with its separators, so mirror the number in a hidden input for a form

<!-- example: number-field/locale-separators.tsx -->
```tsx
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
```
<!-- /example -->

## Form-Friendly Numeric Row

When to use:

- a native form should submit the value directly

Composition notes:

- put `name` on a hidden input that mirrors `value`; `name` on `NumberFieldInput` submits the shown text with its separators
- control the value so the hidden input and a reset follow it

Trade-offs:

- easy native submission
- still needs backend validation

<!-- example: number-field/form-submit-and-reset.tsx -->
```tsx
import {
  Button,
  Icon,
  Label,
  NumberField,
  NumberFieldDecrementButton,
  NumberFieldIncrementButton,
  NumberFieldInput,
  Text,
} from '@vega-ui/react';
import { MinusIcon, PlusIcon } from '@vega-ui/icons';
import { FormEvent, useId, useState } from 'react';

const DEFAULT_BUDGET = 2500;

export default function FormSubmitAndReset() {
  const id = useId();
  const [budget, setBudget] = useState(DEFAULT_BUDGET);
  const [submitted, setSubmitted] = useState('');

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(`monthlyBudget=${new FormData(event.currentTarget).get('monthlyBudget')}`);
  };

  const onReset = () => {
    setBudget(DEFAULT_BUDGET);
    setSubmitted('');
  };

  return (
    <form
      onSubmit={onSubmit}
      onReset={onReset}
      style={{ display: 'grid', gap: 'var(--spacing-12)', width: '100%', maxWidth: 280 }}
    >
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor={id}>Monthly budget, USD</Label>
        <NumberField min={0} max={1000000} step={500} value={budget} onChangeValue={setBudget} maximumFractionDigits={0}>
          <NumberFieldDecrementButton square aria-label='Decrease budget by 500'><Icon><MinusIcon /></Icon></NumberFieldDecrementButton>
          <NumberFieldInput id={id} required />
          <NumberFieldIncrementButton square aria-label='Increase budget by 500'><Icon><PlusIcon /></Icon></NumberFieldIncrementButton>
        </NumberField>
        <input type='hidden' name='monthlyBudget' value={Number.isNaN(budget) ? '' : budget} />
      </div>
      <div style={{ display: 'flex', gap: 'var(--spacing-4)' }}>
        <Button type='submit'>Save</Button>
        <Button type='reset' variant='secondary' appearance='ghost'>Reset</Button>
      </div>
      <Text textStyle='body-sm' role='status' style={{ color: 'var(--label-secondary)' }}>{submitted}</Text>
    </form>
  );
}
```
<!-- /example -->
