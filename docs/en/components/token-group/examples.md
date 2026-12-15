# TokenGroup Examples

## Basic

### Basic: removable labels

Every token has a `TokenRemove` that takes its label out of the state. Delete or Backspace on a focused token presses the same button.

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

### Basic: sizes

`size` sets the height and the text of the tokens: `sm`, `md` and `lg`, a step below the controls of the same size. Tokens without a `TokenRemove` are read-only.

<!-- example: token-group/sizes.tsx -->
```tsx
import { Token, TokenGroup, TokenList } from '@vega-ui/react';

const sizes = ['sm', 'md', 'lg'] as const;

export default function Sizes() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
      {sizes.map((size) => (
        <TokenGroup key={size} aria-label={`Skills, ${size}`} size={size}>
          <TokenList>
            <Token value='typescript'>TypeScript</Token>
            <Token value='figma'>Figma</Token>
            <Token value='sql'>SQL</Token>
          </TokenList>
        </TokenGroup>
      ))}
    </div>
  );
}
```
<!-- /example -->

### Basic: a color mark before the text

Anything before the text is part of the token, like a dot for the color of a label. Hide a decorative mark with `aria-hidden`.

<!-- example: token-group/with-prefix.tsx -->
```tsx
import { useState } from 'react';
import { Icon, Token, TokenGroup, TokenList, TokenRemove } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

const initial = [
  { name: 'Bug', color: 'var(--color-red-500)' },
  { name: 'Feature', color: 'var(--color-green-500)' },
  { name: 'Docs', color: 'var(--color-blue-500)' },
  { name: 'Blocked', color: 'var(--color-amber-500)' },
];

export default function WithPrefix() {
  const [labels, setLabels] = useState(initial);

  return (
    <TokenGroup aria-label='Issue labels' size='sm'>
      <TokenList>
        {labels.map((label) => (
          <Token key={label.name} value={label.name}>
            <span aria-hidden style={{ width: 8, height: 8, borderRadius: '50%', background: label.color, flexShrink: 0 }} />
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

### Basic: colored tokens

A token has no color variants: set `--token-color` and `--token-background-color` on it, here with the colors of a ghost `Badge`. `TokenRemove` takes the color of its token.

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

## Controlled/Stateful

### Controlled/Stateful: labels that filter a list

With `selection='multiple'`, the tokens become filters: the parent keeps the chosen labels in `value` and shows the projects that have any of them.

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

### Controlled/Stateful: a primary value among removable ones

With `selection='single'`, one token is selected, here the primary language. Removing the selected token makes the next one primary.

<!-- example: token-group/single-selection.tsx -->
```tsx
import { useState } from 'react';
import { Icon, Text, Token, TokenGroup, TokenList, TokenRemove } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

export default function SingleSelection() {
  const [languages, setLanguages] = useState(['English', 'Spanish', 'Japanese']);
  const [primary, setPrimary] = useState<string | null>('English');

  const remove = (language: string) => {
    const rest = languages.filter((item) => item !== language);
    setLanguages(rest);
    if (primary === language) setPrimary(rest[0] ?? null);
  };

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', width: '100%', maxWidth: 360 }}>
      <TokenGroup aria-label='Spoken languages' size='sm' selection='single' value={primary} onChangeValue={setPrimary}>
        <TokenList>
          {languages.map((language) => (
            <Token key={language} value={language}>
              {language}
              <TokenRemove aria-label={`Remove ${language}`} onClick={() => remove(language)}>
                <Icon><XIcon strokeWidth={2.5} /></Icon>
              </TokenRemove>
            </Token>
          ))}
        </TokenList>
      </TokenGroup>
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
        {primary === null ? 'Add a language to choose the primary one.' : `${primary} is shown first on your profile.`}
      </Text>
    </div>
  );
}
```
<!-- /example -->

## Form/Integration

### Form/Integration: reviewers picked in a combobox

A [Combobox](../combobox/) adds a person to the group and clears its text; the list offers only the people not chosen yet, and "Clear all" empties the group.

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

### Form/Integration: values chosen in a multiple select

A `Select` with `multiple` shows a count in the field, and the group below lists the chosen regions so each can be removed without opening the list.

<!-- example: token-group/select-multiple.tsx -->
```tsx
import { useId, useState } from 'react';
import {
  Icon,
  Label,
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
  Token,
  TokenGroup,
  TokenList,
  TokenRemove,
} from '@vega-ui/react';
import { ChevronDownIcon, XIcon } from '@vega-ui/icons';

const regions = ['Europe', 'North America', 'South America', 'Asia', 'Africa', 'Oceania'];

export default function SelectMultiple() {
  const id = useId();
  const [chosen, setChosen] = useState(['Europe', 'Asia']);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 320 }}>
      <Label htmlFor={id}>Shipping regions</Label>
      <Select multiple value={chosen} onChangeValue={setChosen}>
        <SelectCombobox id={id}>
          <SelectValue placeholder='Choose regions'>{chosen.length === 0 ? undefined : `${chosen.length} regions`}</SelectValue>
          <SelectIcon><ChevronDownIcon /></SelectIcon>
        </SelectCombobox>
        <SelectListbox>
          {regions.map((region) => <SelectOption key={region} value={region}>{region}</SelectOption>)}
        </SelectListbox>
      </Select>
      <TokenGroup aria-label='Chosen regions' size='sm'>
        <TokenList>
          {chosen.map((region) => (
            <Token key={region} value={region}>
              {region}
              <TokenRemove aria-label={`Remove ${region}`} onClick={() => setChosen((current) => current.filter((item) => item !== region))}>
                <Icon><XIcon strokeWidth={2.5} /></Icon>
              </TokenRemove>
            </Token>
          ))}
        </TokenList>
      </TokenGroup>
    </div>
  );
}
```
<!-- /example -->

### Form/Integration: tokens a form submits

The group renders no inputs. Render a hidden input for each value next to it, and the form submits the tokens like any other field.

<!-- example: token-group/form-submission.tsx -->
```tsx
import { FormEvent, useState } from 'react';
import { Button, Icon, Text, Token, TokenGroup, TokenList, TokenRemove } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

export default function FormSubmission() {
  const [tags, setTags] = useState(['onboarding', 'mobile', 'q3']);
  const [sent, setSent] = useState('');

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(new FormData(event.currentTarget).getAll('tag').join(', '));
  };

  return (
    <form onSubmit={onSubmit} style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 360 }}>
      <TokenGroup aria-label='Tags' size='sm'>
        <TokenList>
          {tags.map((tag) => (
            <Token key={tag} value={tag}>
              {tag}
              <TokenRemove aria-label={`Remove ${tag}`} onClick={() => setTags((current) => current.filter((item) => item !== tag))}>
                <Icon><XIcon strokeWidth={2.5} /></Icon>
              </TokenRemove>
            </Token>
          ))}
        </TokenList>
      </TokenGroup>
      {tags.map((tag) => <input key={tag} type='hidden' name='tag' value={tag} />)}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
        <Button type='submit' size='sm'>Save tags</Button>
        <Text role='status' textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>{sent === '' ? '' : `Sent: ${sent}`}</Text>
      </div>
    </form>
  );
}
```
<!-- /example -->

## Error

### Error: an address that is not valid

Enter or a comma turns the text into a token. An address that is not valid stays in the field, marked with `aria-invalid` and explained in a `HelperText` with `invalid`.

<!-- example: token-group/email-entry.tsx -->
```tsx
import { KeyboardEvent, useId, useState } from 'react';
import { HelperText, Icon, Label, TextField, TextFieldInput, Token, TokenGroup, TokenList, TokenRemove } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export default function EmailEntry() {
  const id = useId();
  const messageId = `${id}-message`;
  const [emails, setEmails] = useState(['dana@northwind.io']);
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter' && event.key !== ',') return;

    event.preventDefault();
    const email = text.trim();
    if (email === '') return;
    if (!isEmail(email)) return setError(`“${email}” is not a full address, like dana@northwind.io.`);
    if (emails.includes(email)) return setError(`${email} is already invited.`);

    setEmails((current) => [...current, email]);
    setText('');
    setError('');
  };

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 360 }}>
      <Label htmlFor={id}>Invite by email</Label>
      <TextField>
        <TextFieldInput
          id={id}
          placeholder='Type an address and press Enter'
          aria-describedby={messageId}
          aria-invalid={error !== '' || undefined}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setError('');
          }}
          onKeyDown={onKeyDown}
        />
      </TextField>
      <HelperText id={messageId} invalid={error !== ''}>{error === '' ? 'Separate addresses with Enter or a comma.' : error}</HelperText>
      <TokenGroup aria-label='Invited people' size='sm'>
        <TokenList>
          {emails.map((email) => (
            <Token key={email} value={email}>
              {email}
              <TokenRemove aria-label={`Remove ${email}`} onClick={() => setEmails((current) => current.filter((item) => item !== email))}>
                <Icon><XIcon strokeWidth={2.5} /></Icon>
              </TokenRemove>
            </Token>
          ))}
        </TokenList>
      </TokenGroup>
    </div>
  );
}
```
<!-- /example -->

## Disabled

### Disabled: a recipient that cannot be removed

The owner of the report always receives it: their token is disabled, so its `TokenRemove` is disabled and the arrow keys skip it. A hint linked through `aria-describedby` says why.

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

### Disabled: the whole group while saving

`disabled` on the group disables every token and its `TokenRemove`, and takes the group out of the tab order while the changes are saved.

<!-- example: token-group/disabled-group.tsx -->
```tsx
import { useEffect, useState } from 'react';
import { Button, Icon, Token, TokenGroup, TokenList, TokenRemove } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

export default function DisabledGroup() {
  const [topics, setTopics] = useState(['Releases', 'Security', 'Billing']);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!saving) return;

    const timer = setTimeout(() => setSaving(false), 1500);
    return () => clearTimeout(timer);
  }, [saving]);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 360 }}>
      <TokenGroup aria-label='Subscribed topics' size='sm' disabled={saving} aria-busy={saving || undefined}>
        <TokenList>
          {topics.map((topic) => (
            <Token key={topic} value={topic}>
              {topic}
              <TokenRemove aria-label={`Remove ${topic}`} onClick={() => setTopics((current) => current.filter((item) => item !== topic))}>
                <Icon><XIcon strokeWidth={2.5} /></Icon>
              </TokenRemove>
            </Token>
          ))}
        </TokenList>
      </TokenGroup>
      <Button size='sm' style={{ justifySelf: 'start' }} disabled={saving} onClick={() => setSaving(true)}>
        {saving ? 'Saving…' : 'Save subscriptions'}
      </Button>
    </div>
  );
}
```
<!-- /example -->

## Edge

### Edge: long values

A long value is cut with an ellipsis when you wrap the text in an element with `min-width: 0`, `overflow: hidden` and `text-overflow: ellipsis`. The `title` shows the whole value on hover; the name of the token keeps the whole text.

<!-- example: token-group/long-values.tsx -->
```tsx
import { useState } from 'react';
import { Icon, Token, TokenGroup, TokenList, TokenRemove } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

export default function LongValues() {
  const [files, setFiles] = useState([
    'quarterly-report-final-reviewed-by-finance-and-legal.pdf',
    'logo.svg',
    'onboarding-research-interview-notes-march.docx',
  ]);

  return (
    <TokenGroup aria-label='Attached files' size='sm' style={{ width: '100%', maxWidth: 320 }}>
      <TokenList>
        {files.map((file) => (
          <Token key={file} value={file} title={file}>
            <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>{file}</span>
            <TokenRemove aria-label={`Remove ${file}`} onClick={() => setFiles((current) => current.filter((item) => item !== file))}>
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

### Edge: an empty group

The group stays rendered once its last token is gone, so it can move the focus to the element before it. A hint linked through `aria-describedby` says what an empty group means.

<!-- example: token-group/empty-group.tsx -->
```tsx
import { useId, useState } from 'react';
import { Button, HelperText, Icon, Token, TokenGroup, TokenList, TokenRemove } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

const allFilters = ['Open', 'Assigned to me', 'This week'];

export default function EmptyGroup() {
  const hintId = useId();
  const [filters, setFilters] = useState(allFilters);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 360 }}>
      <TokenGroup aria-label='Active filters' aria-describedby={hintId} size='sm'>
        <TokenList>
          {filters.map((filter) => (
            <Token key={filter} value={filter}>
              {filter}
              <TokenRemove aria-label={`Remove ${filter}`} onClick={() => setFilters((current) => current.filter((item) => item !== filter))}>
                <Icon><XIcon strokeWidth={2.5} /></Icon>
              </TokenRemove>
            </Token>
          ))}
        </TokenList>
      </TokenGroup>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-4)' }}>
        <HelperText id={hintId}>{filters.length === 0 ? 'No filters: showing all 48 tasks.' : `Showing tasks that match ${filters.length} filters.`}</HelperText>
        {filters.length === 0 && <Button size='xs' variant='secondary' appearance='transparent' onClick={() => setFilters(allFilters)}>Restore filters</Button>}
      </div>
    </div>
  );
}
```
<!-- /example -->
