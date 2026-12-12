# Alert: анатомия

## Обзор

`Alert` — одна поверхность для короткого сообщения обратной связи. Положите в него `AlertIcon` и `AlertContent` со своим текстом. `Text` внутри алерта берёт цвет его `variant`, иконка тоже. `textStyle` задаёт стиль текста алерта, по умолчанию `label-lg`: его берёт заголовок, а `AlertIcon` берёт от него размер, 1.125em, и стоит по центру первой строки.

## Обязательные части

### `Alert`

Обязательна. Отвечает за семантический вариант и внешний вид и раскладывает дочерние элементы в ряд.

## Необязательные части

Обычно в сообщении есть:

- `AlertIcon` с иконкой, подходящей варианту, например иконка информации, предупреждения или галочка из любого набора иконок; [рецепт](./index.md#свой-компонент) выбирает её по `variant` один раз для всего приложения
- `AlertContent`, колонка текста, которая занимает остаток ряда
- в ней заголовок, `Text`, который берёт стиль текста алерта, и поясняющий текст, `Text` с `textStyle='body-sm'`

## Порядок композиции

1. `Alert`
2. `AlertIcon`
3. `AlertContent` с заголовком и сообщением

## Корректные варианты композиции

<!-- example: alert/variants.tsx -->
```tsx
import { Alert, AlertContent, AlertIcon, Text } from '@vega-ui/react';
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon } from '@vega-ui/icons';

export default function Variants() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 560 }}>
      <Alert variant='info'>
        <AlertIcon><InfoIcon /></AlertIcon>
        <AlertContent>
          <Text>Scheduled maintenance</Text>
          <Text textStyle='body-sm'>The dashboard will be read-only on Sunday from 02:00 to 03:00 UTC.</Text>
        </AlertContent>
      </Alert>
      <Alert variant='success'>
        <AlertIcon><CircleCheckIcon /></AlertIcon>
        <AlertContent>
          <Text>Domain verified</Text>
          <Text textStyle='body-sm'>Emails from billing@northwind.io will now pass SPF and DKIM checks.</Text>
        </AlertContent>
      </Alert>
      <Alert variant='warning'>
        <AlertIcon><TriangleAlertIcon /></AlertIcon>
        <AlertContent>
          <Text>Storage almost full</Text>
          <Text textStyle='body-sm'>You have used 46.2 GB of 50 GB. Uploads stop when the limit is reached.</Text>
        </AlertContent>
      </Alert>
      <Alert variant='error' appearance='surface'>
        <AlertIcon><CircleAlertIcon /></AlertIcon>
        <AlertContent>
          <Text>Card declined</Text>
          <Text textStyle='body-sm'>The payment for invoice INV-2048 was declined by the bank. Update the card to keep your plan.</Text>
        </AlertContent>
      </Alert>
    </div>
  );
}
```
<!-- /example -->

## Некорректные варианты композиции

### Alert в роли каркаса всей страницы

Алерты — это сообщения обратной связи, а не замена структуре страницы.

### Длинный сценарий с множеством действий внутри алерта

Когда содержимое превращается в полноценную задачу, обычно лучше подходит другой паттерн.
