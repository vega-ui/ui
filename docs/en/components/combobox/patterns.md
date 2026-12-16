# Combobox Patterns

## Filtered Suggestions With A No-Results Message

When to use:

- the options are known on the client
- users should learn when their text matches nothing

Composition notes:

- keep the text in state with `value` and `onChange` on `ComboboxInput`
- render only the options that match; the list hides by itself while none do
- put the message in a `HelperText` with `role='status'`, linked to the input through `aria-describedby`

Trade-offs:

- filtering stays in your hands, so it can match anywhere in the label, ignore accents or rank results
- the message lives outside the list, so it needs its own place in the layout

<!-- example: combobox/no-results-message.tsx -->
```tsx
import { Combobox, ComboboxIcon, ComboboxInput, ComboboxListbox, ComboboxTrigger, HelperText, Label, ListboxOption, TextField } from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';
import { useId, useState } from 'react';

const languages = [
  'Arabic', 'Bengali', 'Chinese', 'Dutch', 'English', 'French', 'German', 'Hindi', 'Indonesian', 'Italian',
  'Japanese', 'Korean', 'Polish', 'Portuguese', 'Russian', 'Spanish', 'Swahili', 'Turkish', 'Ukrainian', 'Vietnamese',
];

export default function NoResultsMessage() {
  const id = useId();
  const statusId = `${id}-status`;
  const [query, setQuery] = useState('');
  const normalized = query.trim().toLowerCase();
  const matches = languages.filter((language) => language.toLowerCase().includes(normalized));
  const empty = normalized !== '' && matches.length === 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)', width: '100%', maxWidth: 280 }}>
      <Label htmlFor={id}>Subtitles</Label>
      <Combobox>
        <TextField>
          <ComboboxInput
            id={id}
            placeholder='Search languages'
            aria-describedby={statusId}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <ComboboxTrigger square aria-label='Show languages'>
            <ComboboxIcon><ChevronDownIcon /></ComboboxIcon>
          </ComboboxTrigger>
        </TextField>
        <ComboboxListbox aria-label='Languages'>
          {matches.map((language) => <ListboxOption key={language} value={language}>{language}</ListboxOption>)}
        </ComboboxListbox>
      </Combobox>
      <HelperText id={statusId} role='status'>
        {empty ? `No subtitles in “${query.trim()}” yet. Try another language.` : 'Subtitles are available in 20 languages.'}
      </HelperText>
    </div>
  );
}
```
<!-- /example -->

## Value And Text Owned By The App

When to use:

- buttons or other fields set or clear the choice
- the field is restored from a URL, a draft or a server

Composition notes:

- keep the picked value and the text in two states
- set both together when the app changes the choice; a `value` from the parent does not rewrite the input
- set the value to `null`, not `undefined`, to clear it

Trade-offs:

- every change is explicit and testable
- two states must be kept in step, unlike a value-only control such as `Select`

<!-- example: combobox/controlled-value-and-text.tsx -->
```tsx
import { Button, Combobox, ComboboxIcon, ComboboxInput, ComboboxListbox, ComboboxTrigger, Label, ListboxOption, Text, TextField } from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';
import { useId, useState } from 'react';

const CURRENT_USER = 'ana';

const members = [
  { id: 'ana', name: 'Ana Silva' },
  { id: 'kenji', name: 'Kenji Watanabe' },
  { id: 'lena', name: 'Lena Fischer' },
  { id: 'omar', name: 'Omar Haddad' },
  { id: 'priya', name: 'Priya Natarajan' },
  { id: 'tomas', name: 'Tomás Herrera' },
];

const nameOf = (memberId: string | null) => members.find((member) => member.id === memberId)?.name ?? '';

export default function ControlledValueAndText() {
  const id = useId();
  const [assignee, setAssignee] = useState<string | null>('lena');
  const [query, setQuery] = useState(nameOf('lena'));
  const matches = members.filter((member) => member.name.toLowerCase().includes(query.trim().toLowerCase()));

  const assign = (memberId: string | null) => {
    setAssignee(memberId);
    setQuery(nameOf(memberId));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)', width: '100%', maxWidth: 320 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-4)' }}>
        <Label htmlFor={id}>Assignee</Label>
        <div style={{ display: 'flex', gap: 'var(--spacing-2)' }}>
          <Button size='sm' variant='secondary' appearance='ghost' disabled={assignee === CURRENT_USER} onClick={() => assign(CURRENT_USER)}>
            Assign to me
          </Button>
          <Button size='sm' variant='secondary' appearance='ghost' disabled={assignee === null && query === ''} onClick={() => assign(null)}>
            Clear
          </Button>
        </div>
      </div>
      <Combobox value={assignee} onChangeValue={(next) => setAssignee(next)}>
        <TextField>
          <ComboboxInput id={id} placeholder='Search people' value={query} onChange={(event) => setQuery(event.target.value)} />
          <ComboboxTrigger square aria-label='Show team members'>
            <ComboboxIcon><ChevronDownIcon /></ComboboxIcon>
          </ComboboxTrigger>
        </TextField>
        <ComboboxListbox aria-label='Team members'>
          {matches.map((member) => <ListboxOption key={member.id} value={member.id}>{member.name}</ListboxOption>)}
        </ComboboxListbox>
      </Combobox>
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
        {assignee === null ? 'Unassigned: pick someone from the list.' : `Assigned to ${nameOf(assignee)}.`}
      </Text>
    </div>
  );
}
```
<!-- /example -->

## Remote Suggestions

When to use:

- the set is too large to load, such as addresses or users
- results depend on the typed text

Composition notes:

- start a request after a short pause and ignore answers to an older text
- show loading inside the field or next to it, never as a row of the list
- announce the result count or "nothing found" in a status message
- skip the request after a pick, when the text is the label of the picked option

Trade-offs:

- the list stays hidden while a request runs, which keeps it free of placeholder rows
- the request timing, cancellation and errors are yours to handle

<!-- example: combobox/async-suggestions.tsx -->
```tsx
import { Combobox, ComboboxIcon, ComboboxInput, ComboboxListbox, ComboboxTrigger, HelperText, Label, ListboxOption, Spinner, TextField } from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';
import { useEffect, useId, useState } from 'react';

interface City {
  id: string;
  name: string;
  country: string;
}

interface SearchResult {
  query: string;
  cities: City[];
}

const CITIES: City[] = [
  { id: 'ber', name: 'Berlin', country: 'Germany' },
  { id: 'bern', name: 'Bern', country: 'Switzerland' },
  { id: 'bil', name: 'Bilbao', country: 'Spain' },
  { id: 'bol', name: 'Bologna', country: 'Italy' },
  { id: 'bor', name: 'Bordeaux', country: 'France' },
  { id: 'bra', name: 'Bratislava', country: 'Slovakia' },
  { id: 'bru', name: 'Brussels', country: 'Belgium' },
  { id: 'bud', name: 'Budapest', country: 'Hungary' },
  { id: 'gen', name: 'Geneva', country: 'Switzerland' },
  { id: 'gla', name: 'Glasgow', country: 'United Kingdom' },
  { id: 'gra', name: 'Granada', country: 'Spain' },
  { id: 'ham', name: 'Hamburg', country: 'Germany' },
  { id: 'hel', name: 'Helsinki', country: 'Finland' },
  { id: 'kra', name: 'Kraków', country: 'Poland' },
  { id: 'lyo', name: 'Lyon', country: 'France' },
  { id: 'mal', name: 'Málaga', country: 'Spain' },
  { id: 'mar', name: 'Marseille', country: 'France' },
  { id: 'mil', name: 'Milan', country: 'Italy' },
  { id: 'por', name: 'Porto', country: 'Portugal' },
  { id: 'val', name: 'Valencia', country: 'Spain' },
];

const searchCities = (text: string) => new Promise<City[]>((resolve) => {
  setTimeout(() => resolve(CITIES.filter((city) => city.name.toLowerCase().startsWith(text)).slice(0, 6)), 700);
});

const labelOf = (city: City) => `${city.name}, ${city.country}`;

export default function AsyncSuggestions() {
  const id = useId();
  const statusId = `${id}-status`;
  const [query, setQuery] = useState('');
  const [cityId, setCityId] = useState<string | null>(null);
  const [result, setResult] = useState<SearchResult | null>(null);
  const normalized = query.trim().toLowerCase();
  const searching = cityId === null && normalized.length >= 2;

  useEffect(() => {
    if (!searching) return;

    let cancelled = false;
    const timer = setTimeout(() => {
      searchCities(normalized).then((cities) => {
        if (!cancelled) setResult({ query: normalized, cities });
      });
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [normalized, searching]);

  const fresh = result !== null && result.query === normalized;
  const loading = searching && !fresh;
  const suggestions = searching && result !== null && fresh ? result.cities : [];
  const picked = CITIES.find((city) => city.id === cityId);

  let message = 'Type at least 2 letters, for example “br”.';
  if (loading) message = 'Searching…';
  if (searching && fresh) message = suggestions.length === 0 ? `No cities start with “${query.trim()}”.` : `${suggestions.length} cities found.`;
  if (picked) message = `Meeting point: ${labelOf(picked)}.`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)', width: '100%', maxWidth: 320 }}>
      <Label htmlFor={id}>Meeting city</Label>
      <Combobox value={cityId} onChangeValue={(next) => setCityId(next)}>
        <TextField>
          <ComboboxInput
            id={id}
            placeholder='Search cities'
            spellCheck={false}
            aria-describedby={statusId}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {loading && <Spinner size={3} aria-label='Searching cities' />}
          <ComboboxTrigger square aria-label='Show cities'>
            <ComboboxIcon><ChevronDownIcon /></ComboboxIcon>
          </ComboboxTrigger>
        </TextField>
        <ComboboxListbox aria-label='Cities'>
          {suggestions.map((city) => (
            <ListboxOption key={city.id} value={city.id} label={labelOf(city)} style={{ gap: 'var(--spacing-8)' }}>
              {city.name}
              <span style={{ marginInlineStart: 'auto', opacity: 0.7 }}>{city.country}</span>
            </ListboxOption>
          ))}
        </ComboboxListbox>
      </Combobox>
      <HelperText id={statusId} aria-live='polite'>{message}</HelperText>
    </div>
  );
}
```
<!-- /example -->

## Require A Picked Option

When to use:

- the text alone is not a valid answer, and the form needs one of the options
- the text is not reverted on blur, so the form must check the value

Composition notes:

- check `value` on submit, not the text
- mark the input with `aria-invalid`, link the message through `aria-describedby` and move the focus back
- clear the error in `onChangeValue` when an option is picked

Trade-offs:

- users keep what they typed and see why it is not enough
- the check runs on submit, so a wrong text is only reported then

<!-- example: combobox/pick-required-error.tsx -->
```tsx
import { Button, Combobox, ComboboxIcon, ComboboxInput, ComboboxListbox, ComboboxTrigger, HelperText, Label, ListboxOption, Text, TextField } from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';
import { FormEvent, useId, useRef, useState } from 'react';

const airports = [
  { code: 'AMS', name: 'Amsterdam Schiphol' },
  { code: 'BCN', name: 'Barcelona El Prat' },
  { code: 'CDG', name: 'Paris Charles de Gaulle' },
  { code: 'FCO', name: 'Rome Fiumicino' },
  { code: 'FRA', name: 'Frankfurt' },
  { code: 'LHR', name: 'London Heathrow' },
  { code: 'LIS', name: 'Lisbon Humberto Delgado' },
  { code: 'MUC', name: 'Munich' },
];

export default function PickRequiredError() {
  const id = useId();
  const messageId = `${id}-message`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [airport, setAirport] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);
  const [booked, setBooked] = useState('');
  const normalized = query.trim().toLowerCase();
  const matches = airports.filter((item) => item.name.toLowerCase().includes(normalized) || item.code.toLowerCase().startsWith(normalized));

  const onChangeValue = (next: string | null) => {
    setAirport(next);
    if (next !== null) setInvalid(false);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (airport === null) {
      setInvalid(true);
      inputRef.current?.focus();
      return;
    }

    setBooked(`Searching flights from ${airport}.`);
  };

  return (
    <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)', width: '100%', maxWidth: 320 }}>
      <Label htmlFor={id}>From</Label>
      <Combobox value={airport} onChangeValue={onChangeValue}>
        <TextField>
          <ComboboxInput
            id={id}
            ref={inputRef}
            placeholder='City or airport code'
            aria-invalid={invalid}
            aria-describedby={messageId}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <ComboboxTrigger square aria-label='Show airports'>
            <ComboboxIcon><ChevronDownIcon /></ComboboxIcon>
          </ComboboxTrigger>
        </TextField>
        <ComboboxListbox aria-label='Airports'>
          {matches.map((item) => (
            <ListboxOption key={item.code} value={item.code} label={item.name} style={{ gap: 'var(--spacing-8)' }}>
              {item.name}
              <span style={{ marginInlineStart: 'auto', opacity: 0.7 }}>{item.code}</span>
            </ListboxOption>
          ))}
        </ComboboxListbox>
      </Combobox>
      <HelperText id={messageId} invalid={invalid}>
        {invalid ? 'Pick an airport from the list.' : 'Type a city or a three-letter code.'}
      </HelperText>
      <Button type='submit' style={{ alignSelf: 'flex-end', marginBlockStart: 'var(--spacing-9)' }}>Search flights</Button>
      {booked && (
        <Text textStyle='body-sm' role='status' style={{ color: 'var(--label-secondary)' }}>
          {booked}
        </Text>
      )}
    </form>
  );
}
```
<!-- /example -->

## Submitting The Picked Value

When to use:

- the form posts natively or is read with `FormData`
- the server needs an id, not the text

Composition notes:

- `name` on `ComboboxInput` submits the text
- render `<input type='hidden'>` with the picked value from your state
- use `required` on the input when some text must be entered

Trade-offs:

- both the text and the value are visible in the markup, with no hidden part of the component
- the hidden input is your code and must follow the value

<!-- example: combobox/native-form-participation.tsx -->
```tsx
import { Button, Combobox, ComboboxIcon, ComboboxInput, ComboboxListbox, ComboboxTrigger, Label, ListboxOption, Text, TextField } from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';
import { FormEvent, useId, useState } from 'react';

const countries = [
  { code: 'AT', name: 'Austria' },
  { code: 'BE', name: 'Belgium' },
  { code: 'CZ', name: 'Czechia' },
  { code: 'DK', name: 'Denmark' },
  { code: 'FR', name: 'France' },
  { code: 'DE', name: 'Germany' },
  { code: 'IT', name: 'Italy' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'PL', name: 'Poland' },
  { code: 'ES', name: 'Spain' },
];

export default function NativeFormParticipation() {
  const id = useId();
  const [query, setQuery] = useState('');
  const [countryCode, setCountryCode] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState('');
  const matches = countries.filter((country) => country.name.toLowerCase().startsWith(query.trim().toLowerCase()));

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSubmitted(`country=${data.get('country')}, countryCode=${data.get('countryCode') || '(none)'}`);
  };

  return (
    <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)', width: '100%', maxWidth: 320 }}>
      <Label htmlFor={id}>Ship to</Label>
      <Combobox value={countryCode} onChangeValue={(next) => setCountryCode(next)}>
        <TextField>
          <ComboboxInput
            id={id}
            name='country'
            required
            placeholder='Country'
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <ComboboxTrigger square aria-label='Show countries'>
            <ComboboxIcon><ChevronDownIcon /></ComboboxIcon>
          </ComboboxTrigger>
        </TextField>
        <ComboboxListbox aria-label='Countries'>
          {matches.map((country) => <ListboxOption key={country.code} value={country.code}>{country.name}</ListboxOption>)}
        </ComboboxListbox>
      </Combobox>
      <input type='hidden' name='countryCode' value={countryCode ?? ''} />
      <Button type='submit' style={{ alignSelf: 'flex-end', marginBlockStart: 'var(--spacing-9)' }}>Continue</Button>
      {submitted && (
        <Text textStyle='body-sm' role='status' style={{ color: 'var(--label-secondary)' }}>
          Submitted: {submitted}
        </Text>
      )}
    </form>
  );
}
```
<!-- /example -->

## Several Values As Tokens

When to use:

- users pick several values from a long list, like reviewers or tags
- the chosen values should stay visible and be removed one by one

Composition notes:

- keep the chosen values in state and show them in a [TokenGroup](../token-group/) below the field
- keep the `Combobox` value at `null`, add the picked value in `onChangeValue` and clear the text
- leave the chosen values out of the options, and add a "Clear all" button next to the group

Trade-offs:

- the field and the tokens are two controls with their own Tab stops, each a standard pattern
- a combobox holds one value, so the list of chosen values lives in your state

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

## Combobox Inside A Dialog

When to use:

- the choice is part of a short task, such as inviting a person or moving an item

Composition notes:

- put the form, the label and the combobox inside `DialogContent`
- reset the text and the value when the dialog opens
- disable the submit button until an option is picked, so `Enter` without one does nothing
- a list kept open with `open` and no `onChangeOpen`, like a command palette, cannot close, so `Escape` goes straight to the dialog

Trade-offs:

- `Escape` closes the list, then clears the text, and only then closes the dialog, which takes more presses than users may expect
- the list opens in the top layer, so no portal or `z-index` is needed

<!-- example: combobox/combobox-inside-dialog.tsx -->
```tsx
import type { CSSProperties, FormEvent } from 'react';
import {
  Button,
  Combobox,
  ComboboxIcon,
  ComboboxInput,
  ComboboxListbox,
  ComboboxTrigger,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Heading,
  Icon,
  Label,
  ListboxOption,
  Text,
  TextField,
} from '@vega-ui/react';
import { ChevronDownIcon, XIcon } from '@vega-ui/icons';
import { useId, useState } from 'react';

const reviewers = ['Ana Silva', 'Kenji Watanabe', 'Lena Fischer', 'Omar Haddad', 'Priya Natarajan', 'Tomás Herrera'];

export default function ComboboxInsideDialog() {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [reviewer, setReviewer] = useState<string | null>(null);
  const [requested, setRequested] = useState('');
  const matches = reviewers.filter((name) => name.toLowerCase().includes(query.trim().toLowerCase()));

  const onChangeOpen = (next: boolean) => {
    setOpen(next);
    if (!next) return;

    setQuery('');
    setReviewer(null);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (reviewer === null) return;

    setRequested(`Review requested from ${reviewer}.`);
    setOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--spacing-8)', width: '100%' }}>
      <Dialog open={open} onChangeOpen={onChangeOpen}>
        <DialogTrigger asChild>
          <Button>Request review</Button>
        </DialogTrigger>
        <DialogContent aria-labelledby={`${id}-title`}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-8)' }}>
            <Heading id={`${id}-title`} as='h2' textStyle='title'>Request a review</Heading>
            <DialogClose asChild>
              <Button
                square
                aria-label='Close'
                variant='secondary'
                appearance='ghost'
                style={{ flexShrink: 0, '--button-size': '24px', '--button-br-ratio': 0.5 } as CSSProperties}
              >
                <Icon size='xs'><XIcon strokeWidth={2.5} /></Icon>
              </Button>
            </DialogClose>
          </div>
          <form
            onSubmit={onSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)', marginBlockStart: 'var(--spacing-12)' }}
          >
            <Label htmlFor={id}>Reviewer</Label>
            <Combobox value={reviewer} onChangeValue={(next) => setReviewer(next)}>
              <TextField>
                <ComboboxInput id={id} placeholder='Search people' value={query} onChange={(event) => setQuery(event.target.value)} />
                <ComboboxTrigger square aria-label='Show people'>
                  <ComboboxIcon><ChevronDownIcon /></ComboboxIcon>
                </ComboboxTrigger>
              </TextField>
              <ComboboxListbox aria-label='People'>
                {matches.map((name) => <ListboxOption key={name} value={name}>{name}</ListboxOption>)}
              </ComboboxListbox>
            </Combobox>
            <Button type='submit' disabled={reviewer === null} style={{ alignSelf: 'flex-end', marginBlockStart: 'var(--spacing-9)' }}>
              Request
            </Button>
          </form>
        </DialogContent>
      </Dialog>
      {requested && <Text textStyle='body-sm' role='status' style={{ color: 'var(--label-secondary)' }}>{requested}</Text>}
    </div>
  );
}
```
<!-- /example -->

## Commands And Mentions In A Textarea

When to use:

- typing a trigger character, such as `/` for commands or `@` for mentions, offers a list inside a longer text

Composition notes:

- pass the `<textarea>` or `TextArea` to `ComboboxInput` with `asChild`; it gets the role, the ARIA attributes and the keys of the combobox
- control `open`: find the trigger before the caret in `onChange`, and close the list in `onChangeOpen`, which reports `Escape`, leaving the field and a pick; typing only asks to open it
- pass `value={null}` and `autocomplete='none'`, so no value is kept and nothing completes the text
- Combobox offers every text write as a cancelable `beforeinput`, like a spelling correction, so cancel its writes in a native `beforeinput` listener: they are the only ones with `isTrusted` false. React `onBeforeInput` does not receive native `beforeinput` events, so add the listener with `addEventListener`
- insert the fragment at the caret in `onChangeValue` through the state of the textarea, so React keeps track of its text
- while the list is closed the arrows move the caret and `Enter` starts a new line; while it is open they move through the options and `Enter` picks the active one
- mark the first match with `autoFocus={index === 0}`, so it is active as soon as the list shows and `Enter` right after `/su` picks it; an option the user moved to with the arrows stays active while it matches

Trade-offs:

- trigger detection and filtering stay in your hands, so any character, word boundary or ranking works
- the list opens below the whole field, not at the caret

<!-- example: combobox/textarea-commands.tsx -->
```tsx
import type { ChangeEvent } from 'react';
import { Combobox, ComboboxInput, ComboboxListbox, HelperText, Label, ListboxOption, TextArea } from '@vega-ui/react';
import { useEffect, useId, useRef, useState } from 'react';

const commands = [
  { value: 'heading', label: 'Heading', text: '## ' },
  { value: 'checklist', label: 'Checklist', text: '- [ ] ' },
  { value: 'quote', label: 'Quote', text: '> ' },
  { value: 'divider', label: 'Divider', text: '---\n' },
];

const commandBeforeCaret = (text: string, caret: number) => /(?:^|\s)\/(\w*)$/.exec(text.slice(0, caret))?.[1] ?? null;

const keepOwnText = (event: InputEvent) => {
  if (!event.isTrusted) event.preventDefault();
};

export default function TextareaCommands() {
  const id = useId();
  const textarea = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState('');
  const [query, setQuery] = useState<string | null>(null);
  const matches = query === null ? [] : commands.filter((command) => command.label.toLowerCase().startsWith(query.toLowerCase()));

  useEffect(() => {
    const element = textarea.current;
    element?.addEventListener('beforeinput', keepOwnText);

    return () => element?.removeEventListener('beforeinput', keepOwnText);
  }, []);

  const onChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setText(event.target.value);
    setQuery(commandBeforeCaret(event.target.value, event.target.selectionStart));
  };

  const insertCommand = (value: string | null) => {
    const command = commands.find((entry) => entry.value === value);
    const element = textarea.current;
    if (!command || !element || query === null) return;

    const caret = element.selectionStart;
    const start = caret - query.length - 1;
    const position = start + command.text.length;
    setText(text.slice(0, start) + command.text + text.slice(caret));
    setQuery(null);
    requestAnimationFrame(() => element.setSelectionRange(position, position));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)', width: '100%', maxWidth: 360 }}>
      <Label htmlFor={id}>Note</Label>
      <Combobox
        autocomplete='none'
        value={null}
        open={query !== null}
        onChangeOpen={(next) => {
          if (!next) setQuery(null);
        }}
        onChangeValue={insertCommand}
      >
        <ComboboxInput asChild id={id} aria-describedby={`${id}-hint`}>
          <TextArea ref={textarea} rows={4} value={text} onChange={onChange} style={{ width: '100%', resize: 'vertical' }} />
        </ComboboxInput>
        <ComboboxListbox aria-label='Commands'>
          {matches.map((command, index) => <ListboxOption key={command.value} value={command.value} autoFocus={index === 0}>{command.label}</ListboxOption>)}
        </ComboboxListbox>
      </Combobox>
      <HelperText id={`${id}-hint`}>Type / to insert a heading, a checklist, a quote or a divider.</HelperText>
    </div>
  );
}
```
<!-- /example -->
