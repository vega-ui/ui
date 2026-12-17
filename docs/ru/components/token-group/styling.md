# TokenGroup: стилизация

## Обзор

`TokenGroup` задаёт размер своих токенов и сама ничего не рисует. `TokenList` выкладывает токены строкой `flex` с переносом и промежутком `var(--spacing-3)`. `Token` — плашка на `--fills-secondary` с текстом `--label-primary`, на ступень ниже контрола того же размера; выбранный токен выглядит как `Button` primary с `ghost`: текст `--color-primary-500` на его полупрозрачном оттенке. `TokenRemove` — круглая прозрачная кнопка цвета своего токена.

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--token-size` | токены, `TokenRemove` | Высота токена; от неё зависят отступы, скругление и размер `TokenRemove`. Её задаёт `size` на группе. |
| `--token-font-size` | токены | Размер шрифта; его задаёт `size`. |
| `--token-line-height` | токены | Высота строки; её задаёт `size`. |
| `--token-color` | токены | Цвет текста, который берёт и `TokenRemove`. |
| `--token-background-color` | токены | Фон, с `--token-background-color-hover` и `--token-background-color-active`. |

## Переменные на уровне частей

- `TokenGroup`: задаёт `--token-size` равным высоте контрола своего `size` минус `var(--spacing-4)`, а `--token-font-size` и `--token-line-height` — тексту контрола этого размера.
- `TokenList`: `display: flex`, `flex-wrap: wrap`, `gap: var(--spacing-3)`, без отступов и маркеров списка.
- `Token`: `--token-color: var(--label-primary)`, `--token-background-color: var(--fills-secondary)` с заливками `-hover` и `-active`; внутренний отступ — треть `--token-size`, скругление — `--token-size`, умноженный на `--br-ratio`, `gap: var(--spacing-3)` между текстом и `TokenRemove`.
- `TokenRemove`: круг размером `--token-size` минус `var(--spacing-4)` с иконкой вдвое меньше, цвета своего токена, с заливкой этого цвета 12% при наведении и 18% при нажатии.

## Взаимодействие состояний и вариантов

- `[aria-selected]` есть, только когда у группы задан `selection`; заливки наведения и нажатия работают только тогда, потому что без выбора токен нельзя нажать.
- `[data-selected]` отмечает выбранный токен: `--token-color: var(--color-primary-500)` и `--token-background-color` — оттенок этого цвета на 10%, 15% при наведении и 20% при нажатии.
- `[data-disabled]` отмечает отключённый токен, приглушённый `--disabled-opacity`; его отключённый `TokenRemove` второй раз не приглушается.
- `:focus-visible` на токене рисует кольцо фокуса как у кнопок.
- `[role='grid'][aria-multiselectable='true']` отличает группу с `selection='multiple'`.

## Примеры

Передайте группе `className='outlinedTokens'` для токенов с обводкой и нейтрального выбранного состояния:

<!-- example: token-group/styling-examples.css -->
```css
.outlinedTokens [role='gridcell'] {
  --token-background-color: transparent;
  --token-background-color-hover: var(--fills-tertiary);
  --token-background-color-active: var(--fills-secondary);

  box-shadow: inset 0 0 0 1px var(--separator-opaque);
}

.outlinedTokens [role='gridcell'][data-selected] {
  --token-color: var(--label-primary);
  --token-background-color: var(--fills-secondary);
  --token-background-color-hover: var(--fills-secondary-strong);
  --token-background-color-active: var(--fills-secondary-stronger);

  box-shadow: inset 0 0 0 2px var(--label-primary);
}
```
<!-- /example -->

Задайте переменные токена одному токену, чтобы дать ему свой цвет, например цвета `Badge` с `ghost`:

<!-- example: token-group/colored-tokens.tsx -->
```tsx
import { useState, type CSSProperties } from 'react';
import { Icon, Token, TokenGroup, TokenList, TokenRemove } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

const tint = (color: string) => ({
  '--token-color': `var(--color-${color}-accent-700)`,
  '--token-background-color': `oklch(from var(--color-${color}-500) l calc(c + 0.03) h / 0.10)`,
}) as CSSProperties;

const initial = [
  { name: 'Bug', color: 'red' },
  { name: 'Feature', color: 'green' },
  { name: 'Docs', color: 'blue' },
  { name: 'Blocked', color: 'amber' },
  { name: 'Design', color: 'purple' },
];

export default function ColoredTokens() {
  const [labels, setLabels] = useState(initial);

  return (
    <TokenGroup aria-label='Issue labels' size='sm' style={{ maxWidth: 360 }}>
      <TokenList>
        {labels.map((label) => (
          <Token key={label.name} value={label.name} style={tint(label.color)}>
            {label.name}
            <TokenRemove aria-label={`Remove ${label.name}`} onClick={() => setLabels((current) => current.filter((item) => item.name !== label.name))}>
              <Icon><XIcon strokeWidth={2.5} /></Icon>
            </TokenRemove>
          </Token>
        ))}
      </TokenList>
    </TokenGroup>
  );
}
```
<!-- /example -->

## Что не переопределять

- Не убирайте кольцо фокуса: стрелки переносят фокус, ничего не выбирая, и кольцо — единственный признак токена в фокусе.
- Не меняйте порядок токенов через `order` или `row-reverse`: стрелки следуют порядку в DOM.
- Не скрывайте токен через `display: none`: он остаётся токеном. Уберите его из своего состояния.
- Не отличайте выбранный токен только оттенком: оставьте заливку или рамку, которые видны и без цвета.
