# Tree: анатомия

## Обзор

`Tree` — корневой список элементов, и каждый элемент может держать собственный список. Корень хранит состояние и обрабатывает клавиатуру; каждый `TreeItem` регистрирует свой `value` и своего родителя, а `TreeGroup` регистрирует себя у своего элемента, и это делает элемент веткой, так что дерево знает уровни, позиции и то, какие элементы видны. Видимая строка и дети — разные части: строка — это `TreeItemLabel`, дети — `TreeGroup`.

## Обязательные части

### `Tree`

Рендерит `<ul role="tree">`, с `aria-multiselectable` при `multiple` и с `data-size`. Хранит открытые элементы (`expanded`, `defaultExpanded`, `onChangeExpanded`), выбор (`value`, `defaultValue`, `onChangeValue`, `multiple`) и `size`. Ему нужно доступное имя из `aria-label` или `aria-labelledby`.

### `TreeItem`

Рендерит `<li role="treeitem">` — элемент, который получает фокус. У него уникальный в дереве `value`, `aria-level`, `aria-posinset` и `aria-setsize`, `aria-selected` в дереве с выбором и `aria-expanded` только когда в нём есть `TreeGroup`. Его имя берётся из `TreeItemLabel` через `aria-labelledby`, поэтому дети не читаются как часть имени. Необязательный `label` — простой текст, который поиск при наборе ищет вместо текста строки. Задаёт `--tree-level` для отступа.

### `TreeItemLabel`

Рендерит `<div>`: видимую строку элемента с отступом по уровню и его доступное имя. Кладите в неё текст, иконки и `TreeItemTrigger`, но не кнопки и не ссылки: всё внутри называет элемент, а её текст ищет поиск при наборе. Действия вешайте на её `onClick`, который выполняет и Enter. У неё есть `data-selected`, `data-disabled` и `data-expanded`, пока элемент с детьми открыт.

## Необязательные части

### `TreeGroup`

Рендерит `<ul role="group">` с дочерними `TreeItem`. Элемент с `TreeGroup` — элемент с детьми: он получает `aria-expanded`, открывается и закрывается. У закрытой группы есть `hidden="until-found"` и `aria-hidden="true"`, и она остаётся смонтированной. Группа может быть пустой, пока её дети загружаются; отметьте её `aria-busy`.

### `TreeItemTrigger`

Рендерит `<span aria-hidden="true">`, который открывает и закрывает свой элемент по нажатию. Он не входит в порядок табуляции, потому что с клавиатуры элементы открывают вправо и влево. Сам он ничего не рисует: передайте значок, обычно шеврон, направленный к концу строки. У него есть `data-expanded`, и он поворачивается на 90°, пока элемент открыт.

## Порядок композиции

1. `Tree`
2. `TreeItem`, по одному на элемент
3. `TreeItemLabel`, первым в элементе, с необязательным `TreeItemTrigger` перед текстом
4. `TreeGroup`, после подписи, с дочерними `TreeItem`

## Корректные варианты композиции

Дерево названо видимым заголовком через `aria-labelledby`. В каждой строке папки после текста стоит счётчик, поэтому `label` на элементе даёт поиску при наборе простое имя.

<!-- example: tree/valid-composition-patterns.tsx -->
```tsx
import { useId } from 'react';
import { Heading, Icon, Text, Tree, TreeGroup, TreeItem, TreeItemLabel, TreeItemTrigger } from '@vega-ui/react';
import { ChevronRightIcon } from '@vega-ui/icons';
import './examples.css';

const countStyle = { marginInlineStart: 'auto', color: 'var(--label-tertiary)', fontVariantNumeric: 'tabular-nums' };

export default function ValidCompositionPatterns() {
  const titleId = useId();

  return (
    <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--spacing-6)', width: '100%', maxWidth: 320 }}>
      <Heading id={titleId} as='h3' textStyle='title'>Tasks</Heading>
      <Tree aria-labelledby={titleId} size='sm' defaultExpanded={['spring']} defaultValue='design-review'>
        <TreeItem value='spring' label='Spring release'>
          <TreeItemLabel>
            <TreeItemTrigger>
              <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
            </TreeItemTrigger>
            Spring release
            <Text textStyle='body-sm' style={countStyle}>3</Text>
          </TreeItemLabel>
          <TreeGroup>
            <TreeItem value='design-review'><TreeItemLabel>Design review</TreeItemLabel></TreeItem>
            <TreeItem value='pricing-page'><TreeItemLabel>Pricing page</TreeItemLabel></TreeItem>
            <TreeItem value='release-notes'><TreeItemLabel>Release notes</TreeItemLabel></TreeItem>
          </TreeGroup>
        </TreeItem>
        <TreeItem value='backlog' label='Backlog'>
          <TreeItemLabel>
            <TreeItemTrigger>
              <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
            </TreeItemTrigger>
            Backlog
            <Text textStyle='body-sm' style={countStyle}>1</Text>
          </TreeItemLabel>
          <TreeGroup>
            <TreeItem value='dark-mode'><TreeItemLabel>Dark mode for charts</TreeItemLabel></TreeItem>
          </TreeGroup>
        </TreeItem>
      </Tree>
    </section>
  );
}
```
<!-- /example -->

## Некорректные варианты композиции

### `TreeItem` вне `Tree`

Элементу вне дерева не с чем регистрироваться: у него нет уровня, позиции и клавиатуры.

### Текст прямо в `TreeItem`

Имя элемента берётся из `TreeItemLabel`. Текст рядом с подписью, а не внутри неё, не входит в имя и не получает отступа.

### `TreeGroup` внутри `TreeItemLabel`

Группа должна стоять рядом с подписью внутри элемента. Внутри строки она стала бы частью имени элемента и раскладки строки.

### Интерактивные элементы в строке

Ссылки, кнопки и поля внутри `TreeItemLabel` недоступны клавишам дерева, а скринридеры читают строку как один элемент. Вынесите действия рядом с деревом, например в [Toolbar](../toolbar/), который работает с выбранным элементом, или выполняйте их из `onClick` у `TreeItemLabel`.

### Ссылки как элементы

Дерево ссылок — это навигация по сайту. Скринридеры объявляют дерево, а не ссылки, а клавиши дерева заменяют привычный порядок табуляции. Используйте вместо этого [паттерн боковой навигации](./patterns.md#боковая-навигация-без-дерева).
