# TokenGroup Anatomy

## Overview

`TokenGroup` is a grid of one row. `TokenList` is the row, and every `Token` a cell with a `value`, its key in the group. The group owns the selection, its Tab stop and its arrow keys, and moves the focus when the token holding it is removed. The tokens register in the order they are rendered, and that order is the order of the arrow keys.

## Required Parts

### `TokenGroup`

Renders `<div role="grid">`, with `aria-multiselectable` when `selection='multiple'`. It takes all HTML attributes and a `ref`, keeps the selection of its tokens, and sets the size of the tokens through `size`. It has no name of its own: pass `aria-label` or `aria-labelledby`.

### `TokenList`

Renders `<ul role="row">`, laid out as a wrapping `flex` row with a small gap. It holds the tokens and takes all HTML attributes and a `ref`.

### `Token`

One token under its required `value`. It renders `<li role="gridcell">` with the text and the `TokenRemove` you put inside. It gets `tabIndex={0}` when it holds the Tab stop of the group and `-1` otherwise, and, with `selection`, `aria-selected` and `data-selected`. `disabled` disables it alone.

## Optional Parts

### `TokenRemove`

The button that removes its token. It renders `<button type="button">`: a click presses it, and so do Delete and Backspace on the token. Only the button of the token holding the Tab stop of the group is in the tab order, right after its token, with `tabIndex={0}`; the others get `-1`. Name it with `aria-label`, like "Remove Design", pass the glyph as children, and remove the value in `onClick`. It is disabled with its token.

### `Icon`

The [Icon](../icon/) inside `TokenRemove`, usually a cross with a heavier stroke.

## Composition Order

1. `TokenGroup`
2. `TokenList`
3. `Token`, each with a unique `value`, in the order they are shown
4. Its content: the text, then `TokenRemove` with an `Icon` when the token can be removed

## Valid Composition Patterns

The values chosen in a [Combobox](../combobox/), shown below it: a pick adds a token and clears the text, a token's `TokenRemove` takes the value away, and a "Clear all" button empties the group.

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

## Invalid Composition Patterns

### Tokens without a `TokenList`

The grid needs a row between itself and its cells. A `Token` straight inside `TokenGroup` is a cell without a row, which assistive technologies do not announce as part of the grid.

### Two tokens with the same `value`

The group tells its tokens apart by `value`. Two tokens with the same one share one key: they are selected together and the arrow keys stop on one of them.

### Tokens inside a text field

A field with tokens in it mixes a text box and a grid in one control, which has no WAI-ARIA pattern and is announced poorly. Put the group next to the field, as in the pattern above.
