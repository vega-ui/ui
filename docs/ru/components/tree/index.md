# Tree

## Профиль документа

`advanced interactive`

## Кратко

`Tree` — [составной компонент](../../glossary.md#составной-компонент-compound-component), который показывает элементы, вложенные в открывающиеся и закрывающиеся группы, как папки и файлы. Каждый `TreeItem` держит свою видимую строку в `TreeItemLabel`, а элемент с детьми держит их в `TreeGroup`. Компонент следует паттерну дерева WAI-ARIA: дерево — одна остановка табуляции, вверх и вниз переходят между видимыми элементами, вправо и влево открывают и закрывают их, а элементы можно выбирать по одному или по несколько. В дереве без выбора нажатие на строку элемента с детьми открывает и закрывает его; в дереве с выбором нажатие выбирает, а открывает и закрывает значок `TreeItemTrigger`.

## Импорт

```tsx
import {
  Tree,
  TreeItem,
  TreeItemLabel,
  TreeItemTrigger,
  TreeGroup,
  type TreeProps,
  type TreeItemProps,
  type TreeItemLabelProps,
  type TreeItemTriggerProps,
  type TreeGroupProps,
} from '@vega-ui/react';
```

## Экспортируемые типы

- `TreeProps`
- `TreeItemProps`
- `TreeItemLabelProps`
- `TreeItemTriggerProps`
- `TreeGroupProps`
- `TreeSize`
- `TreeValue`

## Минимальная композиция

<!-- example: tree/minimal-composition.tsx -->
```tsx
import { Icon, Tree, TreeGroup, TreeItem, TreeItemLabel, TreeItemTrigger } from '@vega-ui/react';
import { ChevronRightIcon } from '@vega-ui/icons';
import './examples.css';

const chevron = (
  <TreeItemTrigger>
    <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
  </TreeItemTrigger>
);

export default function MinimalComposition() {
  return (
    <Tree aria-label='Files' defaultExpanded={['src']} style={{ width: '100%', maxWidth: 320 }}>
      <TreeItem value='src'>
        <TreeItemLabel>{chevron}src</TreeItemLabel>
        <TreeGroup>
          <TreeItem value='components'>
            <TreeItemLabel>{chevron}components</TreeItemLabel>
            <TreeGroup>
              <TreeItem value='button'><TreeItemLabel>Button.tsx</TreeItemLabel></TreeItem>
              <TreeItem value='dialog'><TreeItemLabel>Dialog.tsx</TreeItemLabel></TreeItem>
            </TreeGroup>
          </TreeItem>
          <TreeItem value='hooks'>
            <TreeItemLabel>{chevron}hooks</TreeItemLabel>
            <TreeGroup>
              <TreeItem value='use-toggle'><TreeItemLabel>useToggle.ts</TreeItemLabel></TreeItem>
            </TreeGroup>
          </TreeItem>
          <TreeItem value='index'><TreeItemLabel>index.ts</TreeItemLabel></TreeItem>
        </TreeGroup>
      </TreeItem>
      <TreeItem value='docs'>
        <TreeItemLabel>{chevron}docs</TreeItemLabel>
        <TreeGroup>
          <TreeItem value='getting-started'><TreeItemLabel>getting-started.md</TreeItemLabel></TreeItem>
          <TreeItem value='changelog'><TreeItemLabel>changelog.md</TreeItemLabel></TreeItem>
        </TreeGroup>
      </TreeItem>
      <TreeItem value='package'><TreeItemLabel>package.json</TreeItemLabel></TreeItem>
      <TreeItem value='readme'><TreeItemLabel>README.md</TreeItemLabel></TreeItem>
    </Tree>
  );
}
```
<!-- /example -->

## Свой компонент

Минимальная композиция выше показывает части на месте. В приложении соберите их один раз в своём файле и импортируйте этот компонент везде. `MyTree` передаёт свои пропсы в `Tree` и рисует `MyTreeItem` для каждого узла `nodes`; `MyTreeItem` добавляет значок-триггер и `TreeGroup` только узлу с `children` и рисует детей так же, так что данные любой глубины становятся деревом. См. [Рецепты компонентов](../../recipes.md).

<!-- example: tree/recipe.tsx -->
```tsx
import { Icon, Tree, TreeGroup, TreeItem, TreeItemLabel, TreeItemTrigger, type TreeProps } from '@vega-ui/react';
import { ChevronRightIcon } from '@vega-ui/icons';
import type { ReactNode } from 'react';
import './examples.css';

interface MyTreeNode {
  value: string
  label: ReactNode
  children?: MyTreeNode[]
}

interface MyTreeItemProps {
  node: MyTreeNode
}

export function MyTreeItem({ node }: MyTreeItemProps) {
  if (node.children === undefined) {
    return (
      <TreeItem value={node.value}>
        <TreeItemLabel>{node.label}</TreeItemLabel>
      </TreeItem>
    );
  }

  return (
    <TreeItem value={node.value}>
      <TreeItemLabel>
        <TreeItemTrigger>
          <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
        </TreeItemTrigger>
        {node.label}
      </TreeItemLabel>
      <TreeGroup>
        {node.children.map((child) => <MyTreeItem key={child.value} node={child} />)}
      </TreeGroup>
    </TreeItem>
  );
}

interface MyTreeProps<Multiple extends boolean = false> extends TreeProps<Multiple> {
  nodes: MyTreeNode[]
}

export function MyTree<Multiple extends boolean = false>({ nodes, ...props }: MyTreeProps<Multiple>) {
  return (
    <Tree {...props}>
      {nodes.map((node) => <MyTreeItem key={node.value} node={node} />)}
    </Tree>
  );
}

const handbook: MyTreeNode[] = [
  {
    value: 'onboarding',
    label: 'Onboarding',
    children: [
      { value: 'first-week', label: 'First week' },
      { value: 'accounts', label: 'Accounts and access' },
    ],
  },
  {
    value: 'engineering',
    label: 'Engineering',
    children: [
      {
        value: 'workflow',
        label: 'Workflow',
        children: [
          { value: 'code-review', label: 'Code review' },
          { value: 'releases', label: 'Releases' },
        ],
      },
      { value: 'on-call', label: 'On-call' },
    ],
  },
  { value: 'holidays', label: 'Holidays' },
];

export default function Recipe() {
  return (
    <MyTree aria-label='Handbook' nodes={handbook} defaultExpanded={['engineering']} defaultValue='on-call' style={{ width: '100%', maxWidth: 320 }} />
  );
}
```
<!-- /example -->

## Обязательные части

- `Tree`: корень `<ul role="tree">`, который хранит открытые элементы, выбор и размер
- `TreeItem`: `<li role="treeitem">` с уникальным `value`
- `TreeItemLabel`: видимая строка элемента и его доступное имя

## Необязательные части

- `TreeGroup`: `<ul role="group">` с детьми; элемент с `TreeGroup` открывается и закрывается
- `TreeItemTrigger`: значок, который открывает и закрывает свой элемент по нажатию, скрытый от вспомогательных технологий

## Порядок композиции

1. `Tree`
2. `TreeItem`
3. `TreeItemLabel`, с необязательным `TreeItemTrigger` внутри
4. `TreeGroup`, после подписи, с вложенными `TreeItem`

## Варианты

- Без выбора или с выбором: `multiple` или любой из `value`, `defaultValue` и `onChangeValue` делает элементы выбираемыми
- Один выбранный элемент или несколько с `multiple`, где `value` — массив
- Неконтролируемый через `defaultExpanded` и `defaultValue` или [контролируемый](../../glossary.md#контролируемый-controlled) через `expanded`, `onChangeExpanded`, `value` и `onChangeValue`
- Размеры через `size`: `xs`, `sm`, `md`, `lg`, `xl`

## Связанные документы

- [Анатомия](./anatomy.md)
- [Примеры](./examples.md)
- [Паттерны](./patterns.md)
- [API](./api.md)
- [Стилизация](./styling.md)
- [Доступность](./accessibility.md)
- [Сравнение](./comparison.md)
- [Решение проблем](./troubleshooting.md)

## Пограничные случаи

- Закрытая `TreeGroup` остаётся смонтированной с `hidden="until-found"` и `aria-hidden="true"`: поиск по странице находит текст закрытых элементов и открывает все элементы над ним без анимации высоты. Раскрытие окончательное: контролирующий родитель, который оставил прежний `expanded`, оставляет эти элементы открытыми, пока не передаст новый `expanded`.
- Пустая `TreeGroup` всё равно делает свой элемент открываемым. Отметьте загружающихся детей атрибутом `aria-busy` на группе и нарисуйте в ней свою заглушку, как в [примере с ленивой загрузкой](./examples.md#пограничный-случай-дети-загружаются-при-открытии-года).
- Поиск при наборе ищет по тексту, который скринридер читает в строке: текст внутри элементов с `aria-hidden`, например значок триггера, пропускается, а переименованную строку находят по новому тексту. Передавайте `label` в `TreeItem`, когда этот текст не совпадает с тем, что набирает пользователь, например когда в строке есть ещё счётчик или лишние слова.
- Элемент с `disabled` получает фокус, но не открывается, не закрывается и не выбирается. Его дети остаются как есть.
- `disabled` на `Tree` отключает все элементы и убирает дерево из порядка обхода по Tab, как у отключённого `select`: ни один элемент не получает фокус, не открывается, не закрывается и не выбирается. Родитель по-прежнему может открывать и закрывать элементы через `expanded`.
- Без `value` и `defaultValue` Tab входит в дерево на первом элементе. Выбранный элемент внутри закрытого не виден, поэтому Tab входит на первом видимом.
- Enter нажимает на строку элемента в фокусе, его `TreeItemLabel`: выполняется `onClick` строки, а затем нажатие выбирает элемент в дереве с выбором или открывает и закрывает элемент с детьми в дереве без выбора. `event.preventDefault()` в `onClick` строки оставляет элемент как есть. На отключённом элементе Enter ничего не делает, и `onClick` строки не выполняется; нажатие указателем на отключённую строку всё равно его вызывает, поэтому проверяйте там состояние, если действие не должно произойти.

## Частые ошибки

- Нет `aria-label` или `aria-labelledby` у `Tree`.
- Дерево для навигации по сайту. Боковая панель со ссылками — это `<nav>` со списками ссылок и сворачиваемыми разделами; см. [паттерн боковой навигации](./patterns.md#боковая-навигация-без-дерева).
- Ссылки, кнопки или поля внутри `TreeItemLabel`: элемент — единственный фокусируемый элемент своей строки, и клавиши дерева не доходят до элементов управления внутри неё.
- Одинаковый `value` у двух элементов: `expanded` и `value` ссылаются на элементы по нему, поэтому он должен быть уникальным во всём дереве.
- Ожидание, что нажатие на строку откроет папку в дереве с выбором: там строка выбирает, а открывает триггер.
- `onClick` на `TreeItem`: `<li>` содержит своих детей, поэтому обработчик срабатывает на нажатия по каждому элементу внутри, а его `preventDefault()` отменяет их открытие и выбор. Действия вешайте на `onClick` у `TreeItemLabel`.
