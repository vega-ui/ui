# TokenGroup: паттерны

## Значения, выбранные в комбобоксе

Когда использовать:

- пользователь выбирает несколько значений из длинного списка, например людей, теги или города
- выбранные значения должны оставаться на виду, и их должно быть легко вернуть

Заметки о композиции:

- храните выбранные значения в состоянии и рендерите для каждого `Token` с `TokenRemove`
- держите значение `Combobox` равным `null`, добавляйте выбранное значение в `onChangeValue` и очищайте текст
- не показывайте выбранные значения среди вариантов, чтобы список предлагал только то, что ещё можно добавить
- ставьте группу под полем, а кнопку «Очистить всё» — рядом с группой

Компромиссы:

- поле и токены — два контрола со своими остановками табуляции, и оба паттерна остаются стандартными для вспомогательных технологий
- токены занимают место под полем, которое растёт по мере добавления значений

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

## Фильтры, которые пользователь включает

Когда использовать:

- короткий набор меток сразу сужает список, без формы, которую нужно отправить

Заметки о композиции:

- задайте `selection='multiple'` и храните выбранные метки в `value`
- хватит токенов только для чтения: не добавляйте `TokenRemove`, если метки постоянные

Компромиссы:

- фильтры применяются сразу; для фильтров, которые отправляет форма, используйте [Checkbox](../checkbox/) внутри [Fieldset](../fieldset/)

<!-- example: token-group/selectable-filters.tsx -->
```tsx
import { useState } from 'react';
import { Text, Token, TokenGroup, TokenList } from '@vega-ui/react';

const projects = [
  { name: 'Website refresh', labels: ['Design', 'Web'] },
  { name: 'Onboarding study', labels: ['Research'] },
  { name: 'Billing API', labels: ['Backend', 'Web'] },
  { name: 'Icon set', labels: ['Design'] },
];

const labels = ['Design', 'Research', 'Backend', 'Web'];

export default function SelectableFilters() {
  const [chosen, setChosen] = useState<string[]>(['Design']);
  const shown = chosen.length === 0 ? projects : projects.filter((project) => project.labels.some((label) => chosen.includes(label)));

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 360 }}>
      <TokenGroup aria-label='Filter by label' size='sm' selection='multiple' value={chosen} onChangeValue={setChosen}>
        <TokenList>
          {labels.map((label) => <Token key={label} value={label}>{label}</Token>)}
        </TokenList>
      </TokenGroup>
      <ul style={{ display: 'grid', gap: 'var(--spacing-2)', margin: 0, padding: 0, listStyle: 'none' }}>
        {shown.map((project) => (
          <li key={project.name}>
            <Text textStyle='body-sm'>{project.name}</Text>
          </li>
        ))}
      </ul>
    </div>
  );
}
```
<!-- /example -->

## Токен, который должен остаться

Когда использовать:

- одно значение обязательно, например владелец среди получателей

Заметки о композиции:

- задайте этому токену `disabled`: его `TokenRemove` отключается вместе с ним, а стрелки его пропускают
- объясните причину в подсказке, связанной через `aria-describedby` группы

Компромиссы:

- стрелки пропускают отключённый токен, поэтому пользователь клавиатуры узнаёт о нём из подсказки

<!-- example: token-group/required-token.tsx -->
```tsx
import { useId, useState } from 'react';
import { HelperText, Icon, Token, TokenGroup, TokenList, TokenRemove } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

const OWNER = 'you@example.com';

export default function RequiredToken() {
  const hintId = useId();
  const [recipients, setRecipients] = useState([OWNER, 'design@example.com', 'ops@example.com']);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 360 }}>
      <TokenGroup aria-label='Report recipients' aria-describedby={hintId} size='sm'>
        <TokenList>
          {recipients.map((recipient) => (
            <Token key={recipient} value={recipient} disabled={recipient === OWNER}>
              {recipient}
              <TokenRemove aria-label={`Remove ${recipient}`} onClick={() => setRecipients((current) => current.filter((item) => item !== recipient))}>
                <Icon><XIcon strokeWidth={2.5} /></Icon>
              </TokenRemove>
            </Token>
          ))}
        </TokenList>
      </TokenGroup>
      <HelperText id={hintId}>The report always goes to you, the owner of the project.</HelperText>
    </div>
  );
}
```
<!-- /example -->
