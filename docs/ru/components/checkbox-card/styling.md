# CheckboxCard: стилизация

## Обзор

`CheckboxCard` построен на `Card` и добавляет небольшой слой стилей, специфичный для карточки: ориентацию, оформление границы при наведении, в отмеченном и неопределённом состояниях и приглушение в отключённом.

## Публичные CSS-переменные

| Переменная | Назначение |
| --- | --- |
| `--card-background-color` | фон карточки, из `Card` |
| `--card-border-color` | основной цвет границы, меняется в зависимости от состояния |
| `--checkbox-card-title-font-size`, `--checkbox-card-title-line-height`, `--checkbox-card-title-font-weight`, `--checkbox-card-title-letter-spacing` | текст `CheckboxCardTitle` для размера корня, если у заголовка нет своего `textStyle` |
| `--checkbox-card-description-font-size`, `--checkbox-card-description-line-height`, `--checkbox-card-description-font-weight`, `--checkbox-card-description-letter-spacing` | текст `CheckboxCardDescription` для размера корня, если у описания нет своего `textStyle` |
| `--checkbox-size` | размер чекбокса в `CheckboxCardControl`: `md` для размеров карточки `sm` и `md`, `lg` для `lg`, если у контрола нет своего `size` |
| `--checkbox-checked-background-color`, `--checkbox-checked-border-color-hover`, `--checkbox-checked-border-color-active`, `--checkbox-checked-color` | цвета отмеченного чекбокса в `CheckboxCardControl` для `variant` корня, если у контрола нет своего `variant` |

## Переменные уровня частей

### Корень

Корневой элемент `.checkboxCard` отвечает за ориентацию, стили границы при наведении, нажатии и в отмеченном состоянии и за приглушение в отключённом.

### Содержимое

`CheckboxCardContent`, `CheckboxCardTitle` и `CheckboxCardDescription` в основном опираются на слой текста и отступов `Card`.

### Контрол

`CheckboxCardControl` — это `Checkbox` без своих `size` и `variant`, поэтому он наследует `--checkbox-size` и цвета `--checkbox-checked-*`, которые корень задаёт для своих размера и варианта.

## Взаимодействие состояний и вариантов

- `data-orientation='vertical' | 'horizontal'` меняет направление раскладки и отступы.
- `data-variant='primary' | 'secondary'` меняет цвет границы в отмеченном и неопределённом состояниях.
- `:has(input[type='checkbox']:checked)` и `:has(...:indeterminate)` управляют состоянием границы выбранной карточки.
- Отключённый чекбокс приглушает всю карточку через `opacity: var(--disabled-opacity)` и отключает границы наведения и нажатия. Внутри карточка задаёт `--disabled-opacity: 1`, поэтому чекбокс не приглушается дважды.
- `aria-invalid='true'` на `CheckboxCardControlInput` или его `:user-invalid`, например у `required` карточки, оставшейся неотмеченной после попытки отправки, задаёт `--card-border-color` значение `--color-error`. Сам компонент `aria-invalid` не ставит.

## Примеры

### Локальное переопределение минимальной ширины

У корня `min-width: 220px`. Уменьшите его локальным классом, когда несколько коротких карточек должны поместиться в одну строку; пример импортирует таблицу стилей, лежащую рядом.

<!-- example: checkbox-card/local-minimum-width-override.css -->
```css
.compactPlanCard {
  min-width: 104px;
}
```
<!-- /example -->

<!-- example: checkbox-card/local-minimum-width-override.tsx -->
```tsx
import {
  CheckboxCard,
  CheckboxCardContent,
  CheckboxCardControl,
  CheckboxCheckedIcon,
  CheckboxIndeterminateIcon,
  CheckboxCardControlInput,
  CheckboxCardDescription,
  CheckboxCardTitle,
  CheckboxIndicator,
} from '@vega-ui/react';
import { CheckIcon, MinusIcon } from '@vega-ui/icons';
import './local-minimum-width-override.css';

const regions = [
  { value: 'eu', title: 'Europe', description: 'Frankfurt' },
  { value: 'us', title: 'US', description: 'Virginia' },
  { value: 'apac', title: 'Asia', description: 'Singapore' },
];

export default function LocalMinimumWidthOverride() {
  return (
    <div role='group' aria-label='Backup regions' style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-4)', width: '100%' }}>
      {regions.map((region) => (
        <CheckboxCard key={region.value} size='sm' className='compactPlanCard'>
          <CheckboxCardContent>
            <CheckboxCardTitle>{region.title}</CheckboxCardTitle>
            <CheckboxCardDescription>{region.description}</CheckboxCardDescription>
          </CheckboxCardContent>
          <CheckboxCardControl>
            <CheckboxCardControlInput name='regions' value={region.value} defaultChecked={region.value === 'eu'} />
            <CheckboxIndicator>
              <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
              <CheckboxIndeterminateIcon><MinusIcon strokeWidth={4} /></CheckboxIndeterminateIcon>
            </CheckboxIndicator>
          </CheckboxCardControl>
        </CheckboxCard>
      ))}
    </div>
  );
}
```
<!-- /example -->

### Свои иконки состояний

Иконки состояний — части `Checkbox`, и ни одна из них не рисует свою иконку, поэтому каждое состояние показывает ту, что вы передали: из любого набора иконок или свой SVG. Обычный вид — `<CheckIcon strokeWidth={4} />` и `<MinusIcon strokeWidth={4} />`; здесь их место занимают ракета и знак разницы.

<!-- example: checkbox-card/custom-state-icons.tsx -->
```tsx
import {
  CheckboxCard,
  CheckboxCardContent,
  CheckboxCardControl,
  CheckboxCheckedIcon,
  CheckboxIndeterminateIcon,
  CheckboxCardControlInput,
  CheckboxCardDescription,
  CheckboxCardTitle,
  CheckboxIndicator,
} from '@vega-ui/react';
import { CheckIcon, DiffIcon, MinusIcon, RocketIcon } from '@vega-ui/icons';

export default function CustomStateIcons() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-6)', width: '100%' }}>
      <CheckboxCard>
        <CheckboxCardContent>
          <CheckboxCardTitle>Deploy after merge</CheckboxCardTitle>
          <CheckboxCardDescription>Ship to production as soon as checks pass.</CheckboxCardDescription>
        </CheckboxCardContent>
        <CheckboxCardControl>
          <CheckboxCardControlInput defaultChecked />
          <CheckboxIndicator>
            <CheckboxCheckedIcon>
              <RocketIcon />
            </CheckboxCheckedIcon>
            <CheckboxIndeterminateIcon><MinusIcon strokeWidth={4} /></CheckboxIndeterminateIcon>
          </CheckboxIndicator>
        </CheckboxCardControl>
      </CheckboxCard>
      <CheckboxCard>
        <CheckboxCardContent>
          <CheckboxCardTitle>Review changed files</CheckboxCardTitle>
          <CheckboxCardDescription>3 of 12 files are already reviewed.</CheckboxCardDescription>
        </CheckboxCardContent>
        <CheckboxCardControl>
          <CheckboxCardControlInput indeterminate />
          <CheckboxIndicator>
            <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
            <CheckboxIndeterminateIcon>
              <DiffIcon />
            </CheckboxIndeterminateIcon>
          </CheckboxIndicator>
        </CheckboxCardControl>
      </CheckboxCard>
    </div>
  );
}
```
<!-- /example -->

## Не переопределяйте

- не ломайте область клика подписанной карточки хаками с pointer-events
- не стилизуйте отмеченные карточки так, чтобы скрывалось отключённое или неопределённое состояние
- не считайте отступы описательного текста независимыми от ориентации карточки
