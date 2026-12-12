# Skeleton: примеры

## Базовый

### Базовый: карточка профиля

Аватар, имя, должность и описание обёрнуты на своих местах. Аватар использует `asChild` и `--skeleton-radius: 50%`, а карточка помечена через `aria-busy`. Кнопка переключает заглушку и содержимое, чтобы было видно: раскладка не сдвигается.

<!-- example: skeleton/profile-card.tsx -->
```tsx
import { Avatar, AvatarFallback, Button, Card, Heading, Skeleton, Text } from '@vega-ui/react';
import { useState, type CSSProperties } from 'react';

const round = { '--skeleton-radius': '50%' } as CSSProperties;

export default function ProfileCard() {
  const [loading, setLoading] = useState(true);

  return (
    <div style={{ display: 'grid', justifyItems: 'start', gap: 'var(--spacing-8)', width: '100%', maxWidth: 360 }}>
      <Button size='sm' variant='secondary' appearance='transparent' onClick={() => setLoading(!loading)}>
        {loading ? 'Show content' : 'Show placeholder'}
      </Button>
      <Card aria-busy={loading} style={{ width: '100%', gap: 'var(--spacing-8)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <Skeleton asChild loading={loading} style={round}>
            <Avatar size='lg'>
              <AvatarFallback>DW</AvatarFallback>
            </Avatar>
          </Skeleton>
          <div style={{ display: 'grid', gap: 'var(--spacing-1)' }}>
            <Heading as='h3' textStyle='title'>
              <Skeleton loading={loading}>Dana Whitfield</Skeleton>
            </Heading>
            <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
              <Skeleton loading={loading}>Product designer</Skeleton>
            </Text>
          </div>
        </div>
        <Text asChild textStyle='body'>
          <p style={{ margin: 0 }}>
            <Skeleton loading={loading}>
              Works on the design system and the onboarding flow. Usually answers within a day.
            </Skeleton>
          </p>
        </Text>
      </Card>
    </div>
  );
}
```
<!-- /example -->

## Контролируемый/с состоянием

### Контролируемый/с состоянием: загрузка по запросу

Пока проекта нет, карточка показывает под `Skeleton` текст-заглушку похожей длины, а `loading` выводится из отсутствия данных. Кнопка Reload сбрасывает данные и запускает запрос заново.

<!-- example: skeleton/load-on-request.tsx -->
```tsx
import { Button, Card, Heading, Skeleton, Text } from '@vega-ui/react';
import { useEffect, useState } from 'react';

interface Project {
  name: string
  description: string
  members: string
  updated: string
}

const placeholder: Project = {
  name: 'Project name',
  description: 'A short description of the project that usually takes about two lines.',
  members: '0 members',
  updated: 'Updated recently',
};

const loaded: Project = {
  name: 'Website redesign',
  description: 'A new marketing site with a shared component library and a faster checkout.',
  members: '8 members',
  updated: 'Updated 2 hours ago',
};

export default function LoadOnRequest() {
  const [project, setProject] = useState<Project | null>(null);
  const [request, setRequest] = useState(0);
  const loading = project === null;
  const shown = project ?? placeholder;

  useEffect(() => {
    const timer = window.setTimeout(() => setProject(loaded), 1500);
    return () => window.clearTimeout(timer);
  }, [request]);

  const reload = () => {
    setProject(null);
    setRequest((current) => current + 1);
  };

  return (
    <div style={{ display: 'grid', justifyItems: 'start', gap: 'var(--spacing-8)', width: '100%', maxWidth: 400 }}>
      <Card aria-busy={loading} style={{ width: '100%', gap: 'var(--spacing-4)' }}>
        <Heading as='h3' textStyle='title'>
          <Skeleton loading={loading}>{shown.name}</Skeleton>
        </Heading>
        <Text asChild textStyle='body'>
          <p style={{ margin: 0 }}>
            <Skeleton loading={loading}>{shown.description}</Skeleton>
          </p>
        </Text>
        <Text textStyle='body-sm' style={{ display: 'flex', gap: 'var(--spacing-6)', color: 'var(--label-secondary)' }}>
          <Skeleton loading={loading}>{shown.members}</Skeleton>
          <Skeleton loading={loading}>{shown.updated}</Skeleton>
        </Text>
      </Card>
      <Button size='sm' variant='secondary' appearance='ghost' disabled={loading} onClick={reload}>
        Reload
      </Button>
    </div>
  );
}
```
<!-- /example -->

## Форма/интеграция

### Форма/интеграция: форма настроек

Поля и кнопка отправки обёрнуты через `asChild`, поэтому заглушки повторяют их форму в точности. Пока значения загружаются, форма помечена `aria-busy`, а контролы `inert`; подписи остаются видимыми, потому что не ждут данных.

<!-- example: skeleton/settings-form.tsx -->
```tsx
import { Button, Label, Skeleton, Text, TextField, TextFieldInput } from '@vega-ui/react';
import { useEffect, useState, type FormEvent } from 'react';

export default function SettingsForm() {
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [saved, setSaved] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setName('Acme Studio');
      setEmail('team@acme.studio');
      setLoading(false);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, []);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSaved(`Saved ${data.get('workspace')}`);
  };

  return (
    <form aria-busy={loading} onSubmit={onSubmit} style={{ display: 'grid', gap: 'var(--spacing-12)', width: '100%', maxWidth: 400 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor='workspace-name'>Workspace name</Label>
        <Skeleton asChild loading={loading}>
          <TextField>
            <TextFieldInput id='workspace-name' name='workspace' value={name} onChange={(event) => setName(event.target.value)} required />
          </TextField>
        </Skeleton>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor='workspace-email'>Contact email</Label>
        <Skeleton asChild loading={loading}>
          <TextField>
            <TextFieldInput id='workspace-email' name='email' type='email' value={email} onChange={(event) => setEmail(event.target.value)} required />
          </TextField>
        </Skeleton>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-8)' }}>
        <Text textStyle='body-sm' role='status' style={{ color: 'var(--label-secondary)' }}>{saved}</Text>
        <Skeleton asChild loading={loading}>
          <Button type='submit'>Save changes</Button>
        </Skeleton>
      </div>
    </form>
  );
}
```
<!-- /example -->

## Пограничный случай

### Пограничный случай: перенесённый текст и части предложения

У длинного текста своя полоса на каждой строке. Во втором абзаце обёрнуты только те части, которые ждут данных.

<!-- example: skeleton/inline-text.tsx -->
```tsx
import { Skeleton, Text } from '@vega-ui/react';

export default function InlineText() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 360 }}>
      <Text asChild textStyle='body'>
        <p style={{ margin: 0 }}>
          <Skeleton>
            The release adds offline drafts, faster search across projects and a new export to spreadsheets.
          </Skeleton>
        </p>
      </Text>
      <Text asChild textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
        <p style={{ margin: 0 }}>
          Last edited by <Skeleton>Dana Whitfield</Skeleton> on <Skeleton>March 12</Skeleton>
        </p>
      </Text>
    </div>
  );
}
```
<!-- /example -->
