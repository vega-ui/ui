# FileTarget

## Профиль документа

`advanced interactive`

## Кратко

`FileTarget` принимает файлы, которые пользователь бросает на него или вставляет, пока фокус внутри него. Своего вида у него нет: целью становится любой элемент — всё окно чата, текст сообщения, превью аватара или пунктирная область в форме. Пока над ним тащат файлы, он помечает себя `data-dragging`, когда может их принять, и `data-rejecting`, когда не может, а курсор показывает, разрешён ли бросок. Принятые файлы уходят в `onAcceptFiles`, остальные — в `onRejectFiles`.

Перетаскивание никогда не бывает единственным способом: держите рядом [FileField](../file-field/), чтобы файлы можно было выбрать кликом или с клавиатуры. Чтобы класть файлы в поле `FileField`, как бросок на нативное файловое поле, используйте [FileFieldTarget](../file-field/api.md#filefieldtarget), цель самого поля: она следует `accept`, `multiple` и `disabled` поля.

## Импорт

```tsx
import { FileTarget, type FileTargetProps } from '@vega-ui/react';
```

## Экспортируемые типы

- `FileTargetProps`

## Минимальная композиция

Пунктирная область в форме с триггером поля внутри цели; оба кладут файлы в одно состояние. Вид задают классы примера, см. [Стилизацию](./styling.md).

<!-- example: file-target/minimal-composition.tsx -->
```tsx
import { FileField, FileFieldInput, FileFieldTrigger, FileTarget, Icon, Label, Text } from '@vega-ui/react';
import { UploadIcon } from '@vega-ui/icons';
import { useId, useState } from 'react';
import './examples.css';

export default function MinimalComposition() {
  const id = useId();
  const [photos, setPhotos] = useState<readonly File[]>([]);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 360 }}>
      <Label htmlFor={id}>Product photos</Label>
      <FileTarget className='fileTargetArea' accept='image/*' multiple onAcceptFiles={setPhotos}>
        <Icon size='lg' style={{ color: 'var(--label-secondary)' }}><UploadIcon /></Icon>
        <Text textStyle='body-sm'>Drop or paste images here, or</Text>
        <FileField accept='image/*' multiple onChangeFiles={setPhotos}>
          <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
            <FileFieldInput id={id} />
            Browse
          </FileFieldTrigger>
        </FileField>
        <Text textStyle='caption' style={{ maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--label-secondary)' }}>
          {photos.length === 0 ? 'PNG, JPG or GIF' : photos.map((photo) => photo.name).join(', ')}
        </Text>
      </FileTarget>
    </div>
  );
}
```
<!-- /example -->

## Обязательные части

- `FileTarget`: элемент, который принимает брошенные и вставленные файлы

## Необязательные части

- `FileField` вокруг него, когда файлы попадают в файловое поле
- `FileFieldTrigger` внутри него или рядом — способ выбрать файлы без перетаскивания

## Порядок композиции

1. `FileTarget`
2. Содержимое цели, среди него `FileFieldTrigger` и `FileFieldInput`

## Варианты

- `FileTarget`: файлы уходят в `onAcceptFiles`, и их хранит ваше состояние. [FileFieldTarget](../file-field/api.md#filefieldtarget): файлы попадают в поле, поэтому форма их отправляет, а `onChangeFiles` поля о них сообщает.
- Любой элемент через `asChild`: целью без обёртки становится `section`, `form` или элемент списка.
- Виды файлов через `accept`, один файл или несколько через `multiple`, как у нативного файлового поля.
- Отключение через `disabled`: перетаскивание проходит мимо, а вставка внутри него вставляет как обычно.

## Связанные документы

- [Анатомия](./anatomy.md)
- [Примеры](./examples.md)
- [Паттерны](./patterns.md)
- [API](./api.md)
- [Стилизация](./styling.md)
- [Доступность](./accessibility.md)
- [Сравнение](./comparison.md)
- [Решение проблем](./troubleshooting.md)
- [FileField](../file-field/)
- [Attachment](../attachment/)

## Пограничные случаи

- Пока файлы тащат, браузер сообщает только их MIME-типы, но не имена. Цель помечает их `data-rejecting`, только когда ни один тип не может подойти под `accept`; `accept` с расширениями, например `.pdf`, или браузер, который не сообщает тип, ждут броска, и тогда файлы сортируются по имени и типу.
- Над целью, которая отклоняет файлы, курсор показывает, что бросок запрещён, и браузер их не бросает, поэтому `onRejectFiles` сообщает только о файлах, пришедших броском или вставкой.
- Без `multiple` несколько файлов отклоняются целиком — и при перетаскивании, и при броске или вставке, как у нативного файлового поля, которое принимает один файл.
- Вставка берёт только файлы из буфера обмена. Вставка текста в текстовое поле внутри цели идёт как обычно. Картинка, скопированная со страницы, приходит файлом, поэтому цель берёт её вместо текста.
- Вставка доходит до цели, только пока фокус внутри неё: в текстовом поле, на кнопке или на самой цели с `tabIndex`.
- В [FileFieldTarget](../file-field/api.md#filefieldtarget) бросок или вставка заменяют файлы поля, как новый выбор в окне выбора. Чтобы добавлять файлы к уже выбранным, храните их в своём состоянии, см. [Паттерны](./patterns.md).

## Типичные ошибки

- Цель без `FileFieldTrigger` внутри или рядом: пользователи клавиатуры, скринридера и сенсорного экрана не могут перетаскивать файлы, а значит, не могут их дать.
- Стили цели только по `:hover` или по своему классу: используйте `[data-dragging]` и `[data-rejecting]`, которые следуют за перетаскиванием.
- Отклонённые файлы показаны только цветом: сообщите о них текстом, например `HelperText` с `aria-live`.
- Расчёт на то, что `accept` остановит файл: он сортирует то, что бросают или вставляют, но тип и размер принятых файлов проверьте перед загрузкой.
- `FileTarget` там, где файлы должны попасть в поле `FileField`: он только сообщает о них через `onAcceptFiles`. Используйте [FileFieldTarget](../file-field/api.md#filefieldtarget).
