# TokenGroup: примеры

## Базовый

### Базовый: убираемые метки

У каждого токена есть `TokenRemove`, который убирает его метку из состояния. Delete или Backspace на токене в фокусе нажимает ту же кнопку.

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

### Базовый: размеры

`size` задаёт высоту и текст токенов: `sm`, `md` и `lg`, на ступень ниже контролов того же размера. Токены без `TokenRemove` доступны только для чтения.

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

### Базовый: цветная метка перед текстом

Всё, что стоит перед текстом, — часть токена, например точка цвета метки. Скройте декоративную метку через `aria-hidden`.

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

### Базовый: цветные токены

У токена нет цветовых вариантов: задайте ему `--token-color` и `--token-background-color`, здесь — цветами `Badge` с `ghost`. `TokenRemove` берёт цвет своего токена.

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

## Контролируемый/с состоянием

### Контролируемый/с состоянием: метки, которые фильтруют список

С `selection='multiple'` токены становятся фильтрами: родитель хранит выбранные метки в `value` и показывает проекты, у которых есть хотя бы одна из них.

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

### Контролируемый/с состоянием: основное значение среди убираемых

С `selection='single'` выбран один токен, здесь — основной язык. Если убрать выбранный токен, основным становится следующий.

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

## Форма/интеграция

### Форма/интеграция: ревьюеры, выбранные в комбобоксе

[Combobox](../combobox/) добавляет человека в группу и очищает текст; список предлагает только тех, кого ещё не выбрали, а «Clear all» очищает группу.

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

### Форма/интеграция: значения, выбранные в Select с multiple

`Select` с `multiple` показывает в поле число, а группа под ним перечисляет выбранные регионы, и каждый можно убрать, не открывая список.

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

### Форма/интеграция: токены, которые отправляет форма

Группа не рендерит инпутов. Отрендерите рядом скрытый инпут на каждое значение, и форма отправит токены, как любое другое поле.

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

## Ошибка

### Ошибка: неверный адрес

Enter или запятая превращают текст в токен. Неверный адрес остаётся в поле, помечается `aria-invalid` и объясняется в `HelperText` с `invalid`.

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

## Отключённый

### Отключённый: получатель, которого нельзя убрать

Владелец отчёта получает его всегда: его токен отключён, поэтому его `TokenRemove` отключён, а стрелки его пропускают. Подсказка, связанная через `aria-describedby`, объясняет почему.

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

### Отключённый: вся группа на время сохранения

`disabled` на группе отключает все токены и их `TokenRemove` и убирает группу из порядка табуляции, пока изменения сохраняются.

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

## Пограничный случай

### Пограничный случай: длинные значения

Длинное значение обрезается многоточием, если обернуть текст в элемент с `min-width: 0`, `overflow: hidden` и `text-overflow: ellipsis`. `title` показывает значение целиком при наведении, а имя токена сохраняет весь текст.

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

### Пограничный случай: пустая группа

Группа остаётся в разметке, когда убран последний токен, чтобы перенести фокус на элемент перед ней. Подсказка, связанная через `aria-describedby`, объясняет, что значит пустая группа.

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
