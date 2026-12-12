# Separator: паттерны

## Разделитель на панели инструментов

Когда использовать:

- соседним действиям нужна ненавязчивая визуальная граница

Заметки по композиции:

- используйте `orientation='vertical'`
- задайте родителю реальную высоту

Компромиссы:

- малый визуальный вес
- зависит от размеров родителя

<!-- example: separator/vertical-divider-in-toolbar.tsx -->
```tsx
import { Button, Icon, Separator } from '@vega-ui/react';
import { AlignCenterIcon, AlignLeftIcon, BoldIcon, ItalicIcon, LinkIcon, ListIcon, ListOrderedIcon } from '@vega-ui/icons';

export default function VerticalDividerInToolbar() {
  return (
    <div
      role='toolbar'
      aria-label='Text formatting'
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--spacing-2)',
        padding: 'var(--spacing-2)',
        border: '1px solid var(--separator-opaque)',
        borderRadius: 'var(--radius-3)',
        background: 'var(--surface-primary)',
      }}
    >
      <Button square aria-label='Bold' variant='secondary' appearance='transparent'>
        <Icon><BoldIcon /></Icon>
      </Button>
      <Button square aria-label='Italic' variant='secondary' appearance='transparent'>
        <Icon><ItalicIcon /></Icon>
      </Button>
      <Button square aria-label='Insert link' variant='secondary' appearance='transparent'>
        <Icon><LinkIcon /></Icon>
      </Button>
      <Separator orientation='vertical' style={{ height: 'var(--spacing-10)', marginInline: 'var(--spacing-2)' }} />
      <Button square aria-label='Bulleted list' variant='secondary' appearance='transparent'>
        <Icon><ListIcon /></Icon>
      </Button>
      <Button square aria-label='Numbered list' variant='secondary' appearance='transparent'>
        <Icon><ListOrderedIcon /></Icon>
      </Button>
      <Separator orientation='vertical' style={{ height: 'var(--spacing-10)', marginInline: 'var(--spacing-2)' }} />
      <Button square aria-label='Align left' variant='secondary' appearance='transparent'>
        <Icon><AlignLeftIcon /></Icon>
      </Button>
      <Button square aria-label='Align center' variant='secondary' appearance='transparent'>
        <Icon><AlignCenterIcon /></Icon>
      </Button>
    </div>
  );
}
```
<!-- /example -->

## Разрыв раздела внутри панели

Когда использовать:

- в панели есть две связанные, но разные области

Заметки по композиции:

- ставьте разделитель между областями, у которых уже есть подписи
- добавляйте отступы раскладкой, а не самим разделителем

Компромиссы:

- поверхность остаётся чистой
- не объясняет причину разделения

<!-- example: separator/section-break-inside-a-panel.tsx -->
```tsx
import { Card, Heading, Separator, Text } from '@vega-ui/react';

export default function SectionBreakInsideAPanel() {
  return (
    <Card style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%' }}>
      <section aria-labelledby='plan-usage-title' style={{ display: 'grid', gap: 'var(--spacing-2)' }}>
        <Heading as='h3' textStyle='title' id='plan-usage-title'>Usage this month</Heading>
        <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>7,420 of 10,000 API requests used.</Text>
      </section>
      <Separator />
      <section aria-labelledby='plan-billing-title' style={{ display: 'grid', gap: 'var(--spacing-2)' }}>
        <Heading as='h3' textStyle='title' id='plan-billing-title'>Next invoice</Heading>
        <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>$49.00 on April 1, charged to Visa ending in 4242.</Text>
      </section>
    </Card>
  );
}
```
<!-- /example -->

## Разрыв в плотной форме

Когда использовать:

- одна поверхность формы содержит несколько коротких групп

Заметки по композиции:

- используйте `Separator` вместе с явными подписями или legend
- не полагайтесь только на линию

Компромиссы:

- большие формы остаются читаемыми
- рядом всё равно нужны семантические подписи разделов

<!-- example: separator/divider-between-field-groups.tsx -->
```tsx
import {
  Button,
  Fieldset,
  FieldsetLegend,
  Label,
  Separator,
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { useState, type FormEvent } from 'react';

export default function DividerBetweenFieldGroups() {
  const [saved, setSaved] = useState('');

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSaved(`Saved ${data.get('fullName')} <${data.get('email')}>, ${data.get('company')}`);
  };

  return (
    <form
      onSubmit={onSubmit}
      onReset={() => setSaved('')}
      style={{ display: 'grid', gap: 'var(--spacing-12)', width: '100%' }}
    >
      <Fieldset style={{ display: 'grid', gap: 'var(--spacing-8)' }}>
        <FieldsetLegend style={{ marginBlockEnd: 'var(--spacing-8)' }}>Personal details</FieldsetLegend>
        <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
          <Label htmlFor='billing-name'>Full name</Label>
          <TextField>
            <TextFieldInput id='billing-name' name='fullName' autoComplete='name' required />
          </TextField>
        </div>
        <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
          <Label htmlFor='billing-email'>Email</Label>
          <TextField>
            <TextFieldInput id='billing-email' name='email' type='email' autoComplete='email' required />
          </TextField>
        </div>
      </Fieldset>
      <Separator />
      <Fieldset style={{ display: 'grid', gap: 'var(--spacing-8)' }}>
        <FieldsetLegend style={{ marginBlockEnd: 'var(--spacing-8)' }}>Company</FieldsetLegend>
        <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
          <Label htmlFor='billing-company'>Company name</Label>
          <TextField>
            <TextFieldInput id='billing-company' name='company' autoComplete='organization' />
          </TextField>
        </div>
      </Fieldset>
      <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-4)' }}>
          <Button type='reset' variant='secondary' appearance='ghost'>Reset</Button>
          <Button type='submit'>Save</Button>
        </div>
        {saved && <Text textStyle='body-sm' role='status' style={{ color: 'var(--label-secondary)', overflowWrap: 'anywhere' }}>{saved}</Text>}
      </div>
    </form>
  );
}
```
<!-- /example -->
