# Attachment

## Профиль документа

`compound`

## Кратко

`Attachment` показывает один файл строкой: квадратная миниатюра `AttachmentThumbnail`, затем имя и детали, которые вы выводите сами, затем действия с файлом. Он одинаково работает для файла, который пользователь только что выбрал, и для файла, лежащего на сервере.

У него нет состояния, своих строк и иконок. Загрузка в процессе, неудачная загрузка, удаление, повтор и скачивание — ваша разметка: `aria-busy` с `Progress`, `aria-invalid` с текстом ошибки, кнопки `Button` и `asChild` на ссылке. Используйте его рядом с [FileField](../file-field/) или [FileTarget](../file-target/), которые дают файлы.

## Импорт

```tsx
import {
  Attachment,
  AttachmentImage,
  AttachmentThumbnail,
  type AttachmentImageProps,
  type AttachmentProps,
  type AttachmentThumbnailProps,
} from '@vega-ui/react';
```

## Экспортируемые типы

- `AttachmentProps`
- `AttachmentThumbnailProps`
- `AttachmentImageProps`

## Минимальная композиция

<!-- example: attachment/minimal-composition.tsx -->
```tsx
import { Attachment, AttachmentThumbnail, Icon, Text } from '@vega-ui/react';
import { FileTextIcon } from '@vega-ui/icons';

export default function MinimalComposition() {
  return (
    <Attachment style={{ width: '100%', maxWidth: 320 }}>
      <AttachmentThumbnail><Icon><FileTextIcon /></Icon></AttachmentThumbnail>
      <div style={{ display: 'grid', minWidth: 0 }}>
        <Text textStyle='body-sm'>contract.pdf</Text>
        <Text textStyle='caption' style={{ color: 'var(--label-secondary)' }}>184 kB</Text>
      </div>
    </Attachment>
  );
}
```
<!-- /example -->

## Свой компонент

Минимальная композиция выше показывает части на своих местах. В приложении соберите их один раз в своём файле, со своим набором иконок и форматом размера, и импортируйте этот компонент везде. `MyAttachment` принимает `name` и `size` файла, показывает превью `file` или `src`, обрезает длинное имя с конца и кладёт полное имя в `title`, а после деталей выводит `actions`. См. [Рецепты компонентов](../../recipes.md).

<!-- example: attachment/recipe.tsx -->
```tsx
import {
  Attachment,
  AttachmentImage,
  AttachmentThumbnail,
  Button,
  Icon,
  Text,
  type AttachmentProps,
} from '@vega-ui/react';
import { FileTextIcon, XIcon } from '@vega-ui/icons';
import { formatFileSize } from '@vega-ui/i18n';
import { CSSProperties, ReactNode } from 'react';

const smallButton = { '--button-height': '24px', '--button-br-ratio': 0.5 } as CSSProperties;

interface MyAttachmentProps extends AttachmentProps {
  name: string
  size: number
  file?: Blob
  src?: string
  actions?: ReactNode
}

export function MyAttachment({ name, size, file, src, actions, ...props }: MyAttachmentProps) {
  return (
    <Attachment {...props}>
      <AttachmentThumbnail><AttachmentImage file={file} src={src} alt='' /><Icon><FileTextIcon /></Icon></AttachmentThumbnail>
      <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
        <Text textStyle='body-sm' title={name} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</Text>
        <Text textStyle='caption' style={{ color: 'var(--label-secondary)' }}>{formatFileSize(size, 'en-US')}</Text>
      </div>
      {actions}
    </Attachment>
  );
}

const cover = 'https://images.unsplash.com/photo-1635776062360-af423602aff3?w=88&h=88&fit=crop&auto=format';

export default function Recipe() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', width: '100%', maxWidth: 320 }}>
      <MyAttachment name='abstract-gradient.jpg' size={1_240_000} src={cover} />
      <MyAttachment
        name='quarterly-report-final-version.pdf'
        size={184_000}
        actions={(
          <Button square size='sm' variant='secondary' appearance='ghost' style={smallButton} aria-label='Remove quarterly-report-final-version.pdf'>
            <Icon size='sm' strokeWidth={2.5}><XIcon /></Icon>
          </Button>
        )}
      />
    </div>
  );
}
```
<!-- /example -->

## Обязательные части

- `Attachment`: строка одного файла

## Необязательные части

- `AttachmentThumbnail`: квадратная миниатюра с вашей иконкой
- `AttachmentImage`: изображение файла в миниатюре

## Порядок композиции

1. `Attachment`
2. `AttachmentThumbnail` с `AttachmentImage` и вашей иконкой
3. Имя и детали, ваш `Text`
4. Действия, ваши `Button`

## Варианты

- Превью: `AttachmentImage` из `file` или `src` поверх вашей иконки или одна иконка
- Элемент: по умолчанию `div`, с `asChild` — `li` в списке или `a`, скачивающая файл
- Состояния, все ваши: готово, загружается с `aria-busy`, ошибка с `aria-invalid`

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

- Длинному имени нужен контейнер с `min-width: 0` вокруг текста, а самому тексту — `overflow: hidden`, `text-overflow: ellipsis` и `white-space: nowrap`. Библиотека не обрезает имя посередине с сохранением расширения; положите полное имя в `title` или рядом, если расширение важно.
- `AttachmentImage` рисует только изображения, которые браузер умеет декодировать. PDF, видео или архив показывают вашу иконку, как и изображение, пока оно не загрузилось, изображение с ошибкой, например HEIC в большинстве браузеров, и ненайденный `src`.
- Object URL файла `file` отзывается, когда файл меняется или изображение размонтируется, поэтому не копируйте его в другое место. Чтобы показать тот же файл в диалоге, вызовите там `useObjectUrl` из `@vega-ui/hooks`.
- Сквозь прозрачное изображение, например логотип в PNG, видны заливка и иконка миниатюры, как у `AvatarImage` поверх запасного содержимого.
- Несколько файлов с одинаковым именем — обычное дело: давайте строкам ключ по своему id или индексу, а не по имени.

## Типичные ошибки

- Передавать в `alt` у `AttachmentImage` имя файла. Имя рядом уже называет файл, поэтому передавайте `alt=''`, и имя не прочитается дважды.
- Показывать во время загрузки только полосу прогресса. Дайте `Progress` `aria-label` с именем файла и отметьте строку `aria-busy`.
- Удалять файл из поля `FileField` кнопкой удаления вложения. Поле хранит то, что выбрал пользователь; список с удалением живёт в вашем состоянии, см. [Паттерны](./patterns.md).
