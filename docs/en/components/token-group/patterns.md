# TokenGroup Patterns

## Values Chosen In A Combobox

When to use:

- users pick several values from a long list, like people, tags or cities
- the chosen values should stay visible and easy to take back

Composition notes:

- keep the chosen values in state and render a `Token` with a `TokenRemove` for each
- keep the `Combobox` value at `null`, add the picked value in `onChangeValue` and clear the text
- leave the chosen values out of the options, so the list offers only what can still be added
- put the group below the field and a "Clear all" button next to the group

Trade-offs:

- the field and the tokens are two controls with their own Tab stops, which keeps both patterns standard for assistive technologies
- the tokens take space below the field, which grows as the user adds values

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

## Filters The User Can Toggle

When to use:

- a short set of labels narrows a list at once, without a form to submit

Composition notes:

- set `selection='multiple'` and keep the chosen labels in `value`
- read-only tokens are enough: leave `TokenRemove` out when the labels are fixed

Trade-offs:

- the filters apply at once; for filters a form submits, use [Checkbox](../checkbox/) inside a [Fieldset](../fieldset/)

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

## A Token That Must Stay

When to use:

- one value is required, like the owner among the recipients

Composition notes:

- set `disabled` on that token: its `TokenRemove` is disabled with it, and the arrow keys skip it
- explain why in a hint linked through `aria-describedby` of the group

Trade-offs:

- the arrow keys skip a disabled token, so a keyboard user learns about it from the hint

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
