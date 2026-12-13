# TokenGroup: анатомия

## Обзор

`TokenGroup` — грид из одной строки. `TokenList` — строка, а каждый `Token` — ячейка со своим `value`, ключом в группе. Группа владеет выбором, своей остановкой табуляции и стрелками и переносит фокус, когда убран токен, на котором он был. Токены регистрируются в порядке рендера, и этот же порядок у стрелок.

## Обязательные части

### `TokenGroup`

Рендерит `<div role="grid">`, с `aria-multiselectable` при `selection='multiple'`. Принимает все HTML-атрибуты и `ref`, хранит выбор своих токенов и задаёт их размер через `size`. Своего имени у неё нет: передайте `aria-label` или `aria-labelledby`.

### `TokenList`

Рендерит `<ul role="row">` — строку `flex` с переносом и небольшим промежутком. Держит токены и принимает все HTML-атрибуты и `ref`.

### `Token`

Один токен под обязательным `value`. Рендерит `<li role="gridcell">` с текстом и `TokenRemove`, который вы кладёте внутрь. Получает `tabIndex={0}`, когда держит остановку табуляции группы, и `-1` в остальных случаях, а с `selection` — `aria-selected` и `data-selected`. `disabled` отключает только его.

## Необязательные части

### `TokenRemove`

Кнопка, которая убирает свой токен. Рендерит `<button type="button">`: её нажимает клик, а также Delete и Backspace на токене. В порядке табуляции только кнопка токена, который держит остановку табуляции группы, — сразу после своего токена, с `tabIndex={0}`; у остальных `-1`. Дайте ей имя через `aria-label`, например «Remove Design», передайте глиф дочерним элементом и уберите значение в `onClick`. Она отключается вместе со своим токеном.

### `Icon`

[Icon](../icon/) внутри `TokenRemove`, обычно крестик с более толстой линией.

## Порядок композиции

1. `TokenGroup`
2. `TokenList`
3. `Token`, у каждого уникальный `value`, в порядке показа
4. Его содержимое: текст, затем `TokenRemove` с `Icon`, если токен можно убрать

## Корректные варианты композиции

Значения, выбранные в [Combobox](../combobox/), показаны под ним: выбор добавляет токен и очищает текст, `TokenRemove` токена убирает значение, а кнопка «Clear all» очищает группу.

<!-- example: token-group/selected-values.tsx -->
```tsx
import { useId, useState } from 'react';
import {
  Button,
  Combobox,
  ComboboxIcon,
  ComboboxInput,
  ComboboxListbox,
  ComboboxTrigger,
  Icon,
  Label,
  ListboxOption,
  TextField,
  Token,
  TokenGroup,
  TokenList,
  TokenRemove,
} from '@vega-ui/react';
import { ChevronDownIcon, XIcon } from '@vega-ui/icons';

const people = ['Ana Silva', 'Kenji Watanabe', 'Lena Fischer', 'Omar Haddad', 'Priya Natarajan', 'Tomás Herrera'];

export default function SelectedValues() {
  const id = useId();
  const [reviewers, setReviewers] = useState(['Lena Fischer', 'Omar Haddad']);
  const [query, setQuery] = useState('');
  const matches = people.filter((person) => !reviewers.includes(person) && person.toLowerCase().includes(query.trim().toLowerCase()));

  const add = (person: string | null) => {
    if (person === null) return;

    setReviewers((current) => [...current, person]);
    setQuery('');
  };

  const remove = (person: string) => setReviewers((current) => current.filter((item) => item !== person));

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', width: '100%', maxWidth: 360 }}>
      <Label htmlFor={id}>Reviewers</Label>
      <Combobox value={null} onChangeValue={add}>
        <TextField>
          <ComboboxInput id={id} placeholder='Add a reviewer' value={query} onChange={(event) => setQuery(event.target.value)} />
          <ComboboxTrigger square aria-label='Show people'>
            <ComboboxIcon><ChevronDownIcon /></ComboboxIcon>
          </ComboboxTrigger>
        </TextField>
        <ComboboxListbox aria-label='People'>
          {matches.map((person) => <ListboxOption key={person} value={person}>{person}</ListboxOption>)}
        </ComboboxListbox>
      </Combobox>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--spacing-4)' }}>
        <TokenGroup aria-label='Chosen reviewers' size='sm'>
          <TokenList>
            {reviewers.map((person) => (
              <Token key={person} value={person}>
                {person}
                <TokenRemove aria-label={`Remove ${person}`} onClick={() => remove(person)}>
                  <Icon><XIcon strokeWidth={2.5} /></Icon>
                </TokenRemove>
              </Token>
            ))}
          </TokenList>
        </TokenGroup>
        {reviewers.length > 0 && (
          <Button size='xs' variant='secondary' appearance='transparent' onClick={() => setReviewers([])}>Clear all</Button>
        )}
      </div>
    </div>
  );
}
```
<!-- /example -->

## Некорректные варианты композиции

### Токены без `TokenList`

Гриду нужна строка между ним и ячейками. `Token` прямо внутри `TokenGroup` — ячейка без строки, и вспомогательные технологии не объявляют её частью грида.

### Два токена с одинаковым `value`

Группа различает токены по `value`. Два токена с одним значением делят один ключ: они выбираются вместе, а стрелки останавливаются только на одном из них.

### Токены внутри текстового поля

Поле с токенами внутри смешивает текстовое поле и грид в одном контроле: для этого нет паттерна WAI-ARIA, и такое поле плохо объявляется. Ставьте группу рядом с полем, как в паттерне выше.
