# TokenGroup

## Профиль документа

`advanced interactive`

## Кратко

`TokenGroup` показывает набор значений токенами — например людей, метки или фильтры, выбранные рядом с полем. Это грид из одной строки: `TokenList` — строка, а каждый `Token` — ячейка, как в [паттерне WAI-ARIA grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/). Tab входит в группу на токене, а затем на его `TokenRemove`, стрелки переносят фокус между токенами, Delete или Backspace убирает токен в фокусе через его `TokenRemove`, а с `selection` токены можно выбирать клавишей Space или кликом. Токены стоят рядом с полем, а не внутри него.

## Импорт

```tsx
import {
  TokenGroup,
  TokenList,
  Token,
  TokenRemove,
  type TokenGroupProps,
  type TokenListProps,
  type TokenProps,
  type TokenRemoveProps,
  type TokenGroupValue,
  type TokenSelection,
  type TokenSize,
} from '@vega-ui/react';
```

## Экспортируемые типы

- `TokenGroupProps`
- `TokenListProps`
- `TokenProps`
- `TokenRemoveProps`
- `TokenGroupValue`
- `TokenSelection`
- `TokenSize`

## Минимальная композиция

<!-- example: token-group/minimal-composition.tsx -->
```tsx
import { useState } from 'react';
import { Icon, Token, TokenGroup, TokenList, TokenRemove } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

export default function MinimalComposition() {
  const [labels, setLabels] = useState(['Design', 'Research', 'Q3']);

  return (
    <TokenGroup aria-label='Labels' size='sm'>
      <TokenList>
        {labels.map((label) => (
          <Token key={label} value={label}>
            {label}
            <TokenRemove aria-label={`Remove ${label}`} onClick={() => setLabels((current) => current.filter((item) => item !== label))}>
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

## Свой компонент

Минимальная композиция выше показывает части на месте. В приложении соберите токен один раз в своём файле, со своим набором иконок, и импортируйте его везде. `MyToken` передаёт свои пропсы в `Token` и рендерит `TokenRemove` с вашей иконкой, когда получает `removeLabel` и `onRemove`. См. [Рецепты компонентов](../../recipes.md).

<!-- example: token-group/recipe.tsx -->
```tsx
import { useState } from 'react';
import { Icon, Token, TokenGroup, TokenList, TokenRemove, type TokenProps } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

interface MyTokenProps extends TokenProps {
  removeLabel?: string
  onRemove?(): void
}

export function MyToken({ removeLabel, onRemove, children, ...props }: MyTokenProps) {
  return (
    <Token {...props}>
      {children}
      {removeLabel !== undefined && onRemove !== undefined && (
        <TokenRemove aria-label={removeLabel} onClick={onRemove}>
          <Icon><XIcon strokeWidth={2.5} /></Icon>
        </TokenRemove>
      )}
    </Token>
  );
}

export default function Recipe() {
  const [cities, setCities] = useState(['Lisbon', 'Osaka', 'Toronto']);

  return (
    <TokenGroup aria-label='Cities' size='sm'>
      <TokenList>
        {cities.map((city) => (
          <MyToken key={city} value={city} removeLabel={`Remove ${city}`} onRemove={() => setCities((current) => current.filter((item) => item !== city))}>
            {city}
          </MyToken>
        ))}
      </TokenList>
    </TokenGroup>
  );
}
```
<!-- /example -->

## Обязательные части

- `TokenGroup`: грид с именем из вашего `aria-label` или `aria-labelledby`
- `TokenList`: его единственная строка, в которой лежат токены
- `Token`: токен с уникальным `value`

## Необязательные части

- `TokenRemove` внутри токена: кнопка, которая его убирает, с вашим `aria-label` и иконкой
- `Icon` внутри `TokenRemove`: глиф кнопки, обычно крестик

## Порядок композиции

1. `TokenGroup`
2. `TokenList`
3. `Token`, у каждого уникальный `value`, в порядке показа
4. Его содержимое: текст, затем `TokenRemove` с `Icon`, если токен можно убрать

## Варианты

- Без выбора (по умолчанию) или с выбором через `selection`: `single` со значением `string | null`, `multiple` со значением `string[]`
- Неконтролируемый через `defaultValue` или контролируемый через `value` и `onChangeValue`
- Размеры через `size`: `sm`, `md`, `lg`, на ступень ниже контролов того же размера
- Отключённый через `disabled` на группе для всех токенов или на токене только для него
- Убираемые токены с `TokenRemove` или токены только для чтения с одним текстом

## Связанные документы

- [Анатомия](./anatomy.md)
- [Примеры](./examples.md)
- [Паттерны](./patterns.md)
- [API](./api.md)
- [Стилизация](./styling.md)
- [Доступность](./accessibility.md)
- [Сравнение](./comparison.md)
- [Решение проблем](./troubleshooting.md)
- [Combobox](../combobox/)

## Пограничные случаи

- Группа не хранит список токенов: вы рендерите `Token` для каждого значения и убираете его в `onClick` его `TokenRemove`. Delete и Backspace только нажимают эту кнопку.
- Когда убран токен, на котором был фокус, фокус переходит на следующий токен, после последнего — на предыдущий, а если токенов не осталось — на элемент перед группой. Не убирайте группу, пока она пуста, чтобы она могла перенести фокус.
- Токен, убранный, пока фокус в другом месте, например кнопкой «Очистить всё», оставляет фокус на месте.
- В порядке табуляции только `TokenRemove` токена в фокусе, сразу после него: Tab с токена переходит на его кнопку, а следующий Tab выводит из группы. Delete или Backspace на токене нажимает ту же кнопку.
- С `selection='single'` нажатие на выбранный токен оставляет его выбранным, как радиокнопку. Для старта без выбранного токена передайте `defaultValue={null}`.
- Отключённый токен стрелки пропускают, его нельзя ни выбрать, ни убрать; его `TokenRemove` тоже отключён.
- Скрытых полей группа не рендерит: её токены не отправляются с формой.

## Частые ошибки

- Группа или `TokenRemove` без `aria-label`: компоненты никогда не задают подпись сами.
- Два токена с одинаковым `value`: группа различает токены только по `value`.
- `Token` прямо внутри `TokenGroup` без `TokenList`: гриду нужна его строка.
- Токены внутри текстового поля: у поля с токенами внутри нет паттерна, который хорошо поддерживают вспомогательные технологии. Ставьте группу рядом с полем.
- Кнопки, кроме `TokenRemove`, или ссылки внутри токена: токен — ячейка, на которую клавиатура переходит целиком.
