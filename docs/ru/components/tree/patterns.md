# Tree: паттерны

## Файловый браузер рядом с просмотром

Когда использовать:

- Панель показывает папки и документы, а открытый из неё документ показан рядом.

Заметки о композиции:

- Оставьте дерево без выбора, чтобы нажатие на строку папки открывало и закрывало её.
- Повесьте действие открытия на `onClick` у `TreeItemLabel` каждого документа; Enter нажимает на ту же строку, так что пользователи клавиатуры открывают документы по Enter.
- Отметьте открытый документ атрибутом `aria-current="true"` на элементе и классом на его строке и держите дерево узким рядом с содержимым.

Компромиссы:

- Хорошо подходит, когда открытие — главное, что делают с элементом.
- Плохо подходит, когда пользователь ещё и выбирает несколько элементов, чтобы что-то с ними сделать: добавьте выбор и вынесите открытие в отдельный элемент управления.

<!-- example: tree/document-browser.tsx -->
```tsx
import { useState } from 'react';
import { Heading, Icon, Text, Tree, TreeGroup, TreeItem, TreeItemLabel, TreeItemTrigger } from '@vega-ui/react';
import { ChevronRightIcon } from '@vega-ui/icons';
import './examples.css';

interface Doc {
  value: string
  title: string
  summary: string
}

const folders = [
  {
    value: 'product',
    name: 'Product',
    docs: [
      { value: 'roadmap', title: 'Roadmap', summary: 'Three themes for the next two quarters: faster search, shared views and offline mode.' },
      { value: 'pricing', title: 'Pricing', summary: 'The Team plan moves to per-seat billing from March; existing workspaces keep their price for a year.' },
    ],
  },
  {
    value: 'team',
    name: 'Team',
    docs: [
      { value: 'onboarding', title: 'Onboarding', summary: 'A new teammate pairs with a buddy for the first two weeks and ships a small fix by Friday.' },
      { value: 'rituals', title: 'Rituals', summary: 'Planning on Mondays, demos every other Thursday, and a written retro at the end of each cycle.' },
    ],
  },
];

export default function DocumentBrowser() {
  const [opened, setOpened] = useState<Doc>(folders[0].docs[0]);

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 'var(--spacing-12)', width: '100%' }}>
      <Tree aria-label='Documents' size='sm' defaultExpanded={['product']} className='documentTree' style={{ flex: '1 1 180px', maxWidth: 240 }}>
        {folders.map((folder) => (
          <TreeItem key={folder.value} value={folder.value}>
            <TreeItemLabel>
              <TreeItemTrigger>
                <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
              </TreeItemTrigger>
              {folder.name}
            </TreeItemLabel>
            <TreeGroup>
              {folder.docs.map((doc) => (
                <TreeItem key={doc.value} value={doc.value} aria-current={doc.value === opened.value ? 'true' : undefined}>
                  <TreeItemLabel className={doc.value === opened.value ? 'openedDocument' : undefined} onClick={() => setOpened(doc)}>
                    {doc.title}
                  </TreeItemLabel>
                </TreeItem>
              ))}
            </TreeGroup>
          </TreeItem>
        ))}
      </Tree>
      <article aria-live='polite' style={{ flex: '2 1 220px', display: 'grid', gap: 'var(--spacing-4)', minWidth: 0 }}>
        <Heading as='h3' textStyle='title'>{opened.title}</Heading>
        <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>{opened.summary}</Text>
      </article>
    </div>
  );
}
```
<!-- /example -->

## Выбор папки

Когда использовать:

- Диалог или панель спрашивает, куда сохранить, переместить или скопировать что-то.

Заметки о композиции:

- Используйте одиночный выбор с `value` и `onChangeValue`; строка выбирает, а папку открывает только триггер, так что выбор родителя его не открывает.
- Показывайте путь выбранной папки рядом с деревом и включайте кнопку подтверждения по `value`.
- Откройте папки, с которых пользователи начинают, через `defaultExpanded`, как пример открывает Finance.

Компромиссы:

- Хорошо подходит для глубоких иерархий, где плоский список путей был бы длинным.
- Плохо подходит для двух-трёх папок: [Select](../select/) или группа [Radio](../radio/) быстрее.

<!-- example: tree/destination-folder.tsx -->
```tsx
import { useId, useState } from 'react';
import { Button, Icon, Text, Tree, TreeGroup, TreeItem, TreeItemLabel, TreeItemTrigger } from '@vega-ui/react';
import { ChevronRightIcon, FolderIcon } from '@vega-ui/icons';
import './examples.css';

interface Folder {
  value: string
  name: string
  children?: Folder[]
}

const folders: Folder[] = [
  {
    value: 'finance',
    name: 'Finance',
    children: [
      { value: 'invoices', name: 'Invoices' },
      { value: 'reports', name: 'Reports' },
    ],
  },
  {
    value: 'marketing',
    name: 'Marketing',
    children: [
      { value: 'campaigns', name: 'Campaigns' },
    ],
  },
  { value: 'archive', name: 'Archive' },
];

const paths: Record<string, string> = {
  finance: 'Finance',
  invoices: 'Finance / Invoices',
  reports: 'Finance / Reports',
  marketing: 'Marketing',
  campaigns: 'Marketing / Campaigns',
  archive: 'Archive',
};

function FolderItem({ folder }: { folder: Folder }) {
  return (
    <TreeItem value={folder.value}>
      <TreeItemLabel>
        {folder.children && (
          <TreeItemTrigger>
            <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
          </TreeItemTrigger>
        )}
        <Icon size='sm' style={{ color: 'var(--label-secondary)', flexShrink: 0 }}><FolderIcon /></Icon>
        {folder.name}
      </TreeItemLabel>
      {folder.children && (
        <TreeGroup>
          {folder.children.map((child) => <FolderItem key={child.value} folder={child} />)}
        </TreeGroup>
      )}
    </TreeItem>
  );
}

export default function DestinationFolder() {
  const titleId = useId();
  const [destination, setDestination] = useState<string | null>(null);
  const [moved, setMoved] = useState<string | null>(null);

  const status = () => {
    if (moved !== null) return `Moved to ${paths[moved]}`;
    if (destination !== null) return paths[destination];

    return 'Choose a folder';
  };

  return (
    <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--spacing-6)', width: '100%', maxWidth: 360 }}>
      <Text id={titleId} textStyle='label-lg'>Move “Q3 report.pdf” to</Text>
      <Tree
        aria-labelledby={titleId}
        size='sm'
        value={destination}
        onChangeValue={(value) => {
          setDestination(value);
          setMoved(null);
        }}
        defaultExpanded={['finance']}
      >
        {folders.map((folder) => <FolderItem key={folder.value} folder={folder} />)}
      </Tree>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-8)' }}>
        <Text textStyle='body-sm' aria-live='polite' style={{ color: 'var(--label-secondary)', minWidth: 0 }}>
          {status()}
        </Text>
        <Button size='sm' disabled={destination === null} onClick={() => setMoved(destination)} style={{ flexShrink: 0 }}>
          Move here
        </Button>
      </div>
    </section>
  );
}
```
<!-- /example -->

## Разделы настроек с кнопками «развернуть всё» и «свернуть всё»

Когда использовать:

- Длинная структура разделов, где пользователь переключается между видом целиком и видом только верхнего уровня.

Заметки о композиции:

- Контролируйте `expanded` и задавайте ему все элементы с детьми или пустой массив из кнопок над деревом.
- Делайте кнопки маленькими и неяркими, рядом с заголовком дерева.

Компромиссы:

- Хорошо подходит для структур, которые просматривают целиком.
- Плохо подходит для больших или ленивых деревьев: развернуть всё — значит показать и загрузить каждый уровень.

<!-- example: tree/expand-all.tsx -->
```tsx
import { useId, useState } from 'react';
import { Button, Icon, Text, Tree, TreeGroup, TreeItem, TreeItemLabel, TreeItemTrigger } from '@vega-ui/react';
import { ChevronRightIcon } from '@vega-ui/icons';
import './examples.css';

const branches = ['general', 'members', 'roles', 'billing'];

const chevron = (
  <TreeItemTrigger>
    <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
  </TreeItemTrigger>
);

export default function ExpandAll() {
  const titleId = useId();
  const [expanded, setExpanded] = useState(['general']);

  return (
    <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--spacing-6)', width: '100%', maxWidth: 360 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-4)' }}>
        <Text id={titleId} textStyle='label-lg'>Settings</Text>
        <div style={{ display: 'flex', gap: 'var(--spacing-2)', flexShrink: 0 }}>
          <Button size='sm' variant='secondary' appearance='ghost' onClick={() => setExpanded(branches)}>
            Expand all
          </Button>
          <Button size='sm' variant='secondary' appearance='ghost' onClick={() => setExpanded([])}>
            Collapse all
          </Button>
        </div>
      </div>
      <Tree aria-labelledby={titleId} size='sm' expanded={expanded} onChangeExpanded={setExpanded}>
        <TreeItem value='general'>
          <TreeItemLabel>{chevron}General</TreeItemLabel>
          <TreeGroup>
            <TreeItem value='name'><TreeItemLabel>Name and logo</TreeItemLabel></TreeItem>
            <TreeItem value='language'><TreeItemLabel>Language and region</TreeItemLabel></TreeItem>
          </TreeGroup>
        </TreeItem>
        <TreeItem value='members'>
          <TreeItemLabel>{chevron}Members</TreeItemLabel>
          <TreeGroup>
            <TreeItem value='invitations'><TreeItemLabel>Invitations</TreeItemLabel></TreeItem>
            <TreeItem value='roles'>
              <TreeItemLabel>{chevron}Roles</TreeItemLabel>
              <TreeGroup>
                <TreeItem value='admins'><TreeItemLabel>Admins</TreeItemLabel></TreeItem>
                <TreeItem value='editors'><TreeItemLabel>Editors</TreeItemLabel></TreeItem>
              </TreeGroup>
            </TreeItem>
          </TreeGroup>
        </TreeItem>
        <TreeItem value='billing'>
          <TreeItemLabel>{chevron}Billing</TreeItemLabel>
          <TreeGroup>
            <TreeItem value='plan'><TreeItemLabel>Plan</TreeItemLabel></TreeItem>
            <TreeItem value='invoices'><TreeItemLabel>Invoices</TreeItemLabel></TreeItem>
          </TreeGroup>
        </TreeItem>
      </Tree>
    </section>
  );
}
```
<!-- /example -->

## Боковая навигация без дерева

Когда использовать:

- Боковая панель перечисляет страницы сайта или приложения, сгруппированные в открывающиеся и закрывающиеся разделы.

Заметки о композиции:

- Не используйте `Tree`: элементы — ссылки на страницы. Используйте `<nav>` с доступным именем и вложенные списки ссылок — паттерн раскрывающейся навигации WAI-ARIA.
- Сделайте каждый раздел [Collapsible](../collapsible/), триггер которого — кнопка; ссылки остаются в обычном порядке табуляции и открываются в новой вкладке, как ожидает пользователь.
- Отметьте ссылку текущей страницы `aria-current="page"` и дайте ей вид выбранной.

Компромиссы:

- Хорошо подходит для навигации: ссылки объявляются как ссылки, Tab доходит до каждой, а состояние хранится в URL.
- Плохо подходит для очень глубоких или очень длинных структур: каждая открытая ссылка — остановка табуляции. Разбейте такую навигацию на страницы или добавьте поиск.

<!-- example: tree/sidebar-navigation.tsx -->
```tsx
import { useState, type MouseEvent } from 'react';
import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger, Icon } from '@vega-ui/react';
import { ChevronRightIcon } from '@vega-ui/icons';
import './examples.css';

const sections = [
  { title: 'Projects', links: [{ href: '#spring-release', label: 'Spring release' }, { href: '#website', label: 'Website' }] },
  { title: 'Reports', links: [{ href: '#weekly', label: 'Weekly' }, { href: '#quarterly', label: 'Quarterly' }] },
  { title: 'Settings', links: [{ href: '#general', label: 'General' }, { href: '#members', label: 'Members' }] },
];

const listStyle = { display: 'grid', gap: 'var(--spacing-1)', margin: 0, padding: 0, listStyle: 'none' };

export default function SidebarNavigation() {
  const [current, setCurrent] = useState('#spring-release');

  const navigate = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setCurrent(event.currentTarget.getAttribute('href') ?? '');
  };

  const link = (href: string, label: string) => (
    <Button
      asChild
      size='sm'
      variant='secondary'
      appearance={href === current ? 'ghost' : 'transparent'}
      style={{ justifyContent: 'flex-start', width: '100%' }}
    >
      <a href={href} aria-current={href === current ? 'page' : undefined} onClick={navigate}>{label}</a>
    </Button>
  );

  return (
    <nav aria-label='Workspace' style={{ width: '100%', maxWidth: 240 }}>
      <ul style={listStyle}>
        {sections.map((section) => (
          <li key={section.title}>
            <Collapsible defaultOpen>
              <CollapsibleTrigger asChild>
                <Button size='sm' variant='secondary' appearance='transparent' className='sidebarSection' style={{ justifyContent: 'flex-start', width: '100%' }}>
                  <Icon width='1em' height='1em' className='directionalIcon'><ChevronRightIcon /></Icon>
                  {section.title}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <ul style={{ ...listStyle, paddingInlineStart: 'var(--spacing-10)', paddingBlockStart: 'var(--spacing-1)' }}>
                  {section.links.map((item) => <li key={item.href}>{link(item.href, item.label)}</li>)}
                </ul>
              </CollapsibleContent>
            </Collapsible>
          </li>
        ))}
      </ul>
    </nav>
  );
}
```
<!-- /example -->
