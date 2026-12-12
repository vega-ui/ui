# Alert

## Профиль документа

`advanced interactive`

## Кратко

`Alert` показывает короткие сообщения обратной связи или статуса с иконкой и текстом, которые вы собираете внутри. Это поверхность обратной связи уровня сообщения: когда `Badge` слишком мал, а `Card` слишком нейтральна.

## Импорт

```tsx
import {
  Alert,
  AlertContent,
  AlertIcon,
  type AlertProps,
} from '@vega-ui/react';
```

## Экспортируемые типы

- `AlertProps`

## Минимальная композиция

<!-- example: alert/minimal-composition.tsx -->
```tsx
import {
  Alert,
  AlertContent,
  AlertIcon,
  Text,
} from '@vega-ui/react';
import { CircleCheckIcon } from '@vega-ui/icons';

export default function MinimalComposition() {
  return (
    <Alert variant='success' style={{ width: '100%' }}>
      <AlertIcon><CircleCheckIcon /></AlertIcon>
      <AlertContent>
        <Text>Saved</Text>
        <Text textStyle='body-sm'>Profile updated successfully.</Text>
      </AlertContent>
    </Alert>
  );
}
```
<!-- /example -->

## Свой компонент

Минимальная композиция выше показывает сообщение на месте. В приложении соберите его один раз в своём файле, со своим набором иконок, и импортируйте этот компонент везде. `MyAlert` передаёт свои пропсы в `Alert` и выбирает иконку по `variant`: знак «i» для info, галочку для success, треугольник для warning и знак в круге для error. См. [Рецепты компонентов](../../recipes.md).

<!-- example: alert/recipe.tsx -->
```tsx
import {
  Alert,
  AlertContent,
  AlertIcon,
  type AlertProps,
  Text,
} from '@vega-ui/react';
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon } from '@vega-ui/icons';
import type { ReactNode } from 'react';

const icons: Record<string, ReactNode> = {
  info: <InfoIcon />,
  success: <CircleCheckIcon />,
  warning: <TriangleAlertIcon />,
  error: <CircleAlertIcon />,
};

export function MyAlert({ variant = 'info', children, ...props }: AlertProps) {
  return (
    <Alert variant={variant} {...props}>
      <AlertIcon>{icons[variant]}</AlertIcon>
      {children}
    </Alert>
  );
}

export default function Recipe() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%' }}>
      <MyAlert>
        <AlertContent>
          <Text>Scheduled maintenance</Text>
          <Text textStyle='body-sm'>The dashboard is read-only on Sunday from 02:00 to 03:00 UTC.</Text>
        </AlertContent>
      </MyAlert>
      <MyAlert variant='success'>
        <AlertContent>
          <Text>Domain verified</Text>
          <Text textStyle='body-sm'>Emails from billing@northwind.io now pass SPF and DKIM checks.</Text>
        </AlertContent>
      </MyAlert>
      <MyAlert variant='warning'>
        <AlertContent>
          <Text>Storage almost full</Text>
          <Text textStyle='body-sm'>You have used 46.2 GB of 50 GB.</Text>
        </AlertContent>
      </MyAlert>
      <MyAlert variant='error'>
        <AlertContent>
          <Text>Card declined</Text>
          <Text textStyle='body-sm'>Update the card to keep your plan.</Text>
        </AlertContent>
      </MyAlert>
    </div>
  );
}
```
<!-- /example -->

## Обязательные части

- `Alert`: корневая поверхность обратной связи

## Необязательные части

Положите в `Alert`:

- `AlertIcon` с иконкой, подходящей варианту; она берёт цвет варианта и размер от текста алерта и стоит по центру первой строки
- `AlertContent`, колонку текста
- `Text` для заголовка и сообщения; он берёт цвет варианта. Заголовок берёт стиль текста алерта, по умолчанию `label-lg`, а сообщение задаёт `textStyle='body-sm'`. Алерт без заголовка задаёт `textStyle='body-sm'` себе

## Порядок композиции

1. `Alert`
2. `AlertIcon`
3. `AlertContent` с заголовком и сообщением

## Варианты

- Семантические варианты: `success`, `error`, `warning`, `info`
- Внешний вид: `fill`, `surface`
- Композиционные варианты: с иконкой или без, с заголовком или без

## Связанные документы

- [Анатомия](./anatomy.md)
- [Примеры](./examples.md)
- [Паттерны](./patterns.md)
- [API](./api.md)
- [Стилизация](./styling.md)
- [Доступность](./accessibility.md)
- [Сравнение](./comparison.md)
- [Решение проблем](./troubleshooting.md)

## Пограничные случаи

- Используйте заголовок, только когда алерту нужна более сильная иерархия.
- Держите текст коротким; длинному содержимому место в другом компоненте.
- Подбирайте вариант алерта по смыслу, а не только по цвету.
- Если содержимое становится пошаговой инструкцией, многоэтапным или сильно интерактивным, алерт обычно уже не подходит.

## Частые ошибки

- Использование алертов как постоянного макета страницы вместо обратной связи.
- Передача серьёзности только цветом или иконкой.
- Размещение сложных сценариев в теле алерта.
