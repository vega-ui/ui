# NumberField: паттерны

## Счётчик количества

Когда использовать:

- компактной строке нужно точное управление количеством

Заметки по композиции:

- размещайте кнопки уменьшения и увеличения по разные стороны от input
- задавайте реалистичные `min` и `max`

Компромиссы:

- точно и компактно
- плотнее, чем простое текстовое поле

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

## Дробная настройка

Когда использовать:

- цены, проценты или измерения требуют малых приращений

Заметки по композиции:

- осознанно задавайте `step` и `maximumFractionDigits`
- проверяйте округление на реальных значениях

Компромиссы:

- точно
- более хрупко, чем сценарии только с целыми числами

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

## Разделители локали

Когда использовать:

- приложение показывает числа так, как их пишет локаль: `1,234.50` в `en-US`, `1.234,50` в `de-DE`, `1 234,50` в `ru-RU`

Заметки по композиции:

- передайте `getNumberSeparators(locale)` из `@vega-ui/i18n` в `decimalSeparator` и `groupSeparator`
- пользователь вводит только цифры и десятичный разделитель: разделители разрядов поле вставляет само, а точка или запятая, которая не разделяет разряды, тоже начинает дробную часть
- `minimumFractionDigits` дополняет дробную часть нулями, когда фокус уходит, — для сумм с копейками
- `groupSeparator=''` отключает группировку — для годов и идентификаторов
- `value` и `onChangeValue` остаются числами в любой локали

Компромиссы:

- привычно пользователю в любой локали
- `name` на `NumberFieldInput` отправляет показанный текст с его разделителями, поэтому для формы дублируйте число в скрытом input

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

## Числовая строка, удобная для форм

Когда использовать:

- нативная форма должна отправлять значение напрямую

Заметки по композиции:

- задавайте `name` скрытому полю, которое повторяет `value`; `name` на `NumberFieldInput` отправит показанный текст с разделителями
- контролируйте значение, чтобы скрытое поле и сброс следовали за ним

Компромиссы:

- простая нативная отправка
- по-прежнему нужна валидация на бэкенде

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
