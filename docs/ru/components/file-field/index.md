# FileField

## Профиль документа

`advanced interactive`

## Кратко

`FileField` — это нативный `<input type="file">` с частями, которые вы собираете и стилизуете. Настоящее поле, `FileFieldInput`, визуально скрыто внутри `FileFieldTrigger` — `<label>`, который выглядит как [Button](../button/): клик по нему открывает окно выбора браузера без всякого скрипта, а поле — единственная остановка Tab. Поле хранит файлы, отправляет их с формой и участвует в проверке `required` и сбросе формы, как любое файловое поле. Вокруг него вы добавляете то, что нужно: `FileFieldValue` показывает имена файлов, а `FileFieldClear` очищает поле — оба внутри [TextField](../text-field/), чтобы выглядеть как поле ввода. `FileField` читает файлы и сообщает о них через `onChangeFiles`. Чтобы принимать ещё и перетащенные или вставленные файлы, поставьте внутрь поля [FileTarget](../file-target/): он записывает принятые файлы в поле. Чтобы показать выбранные файлы по одному, отрисуйте для каждого [Attachment](../attachment/).

## Импорт

```tsx
import {
  FileField,
  FileFieldClear,
  FileFieldInput,
  FileFieldTrigger,
  FileFieldValue,
  type FileFieldClearProps,
  type FileFieldInputProps,
  type FileFieldProps,
  type FileFieldTriggerProps,
  type FileFieldValueProps,
} from '@vega-ui/react';
```

## Экспортируемые типы

- `FileFieldProps`
- `FileFieldTriggerProps`
- `FileFieldInputProps`
- `FileFieldValueProps`
- `FileFieldClearProps`

## Минимальная композиция

Вид поля ввода: триггер, имена файлов и кнопка очистки внутри `TextField`, который показывает ошибку и отключённое состояние поля.

<!-- example: file-field/minimal-composition.tsx -->
```tsx
import { FileField, FileFieldClear, FileFieldInput, FileFieldTrigger, FileFieldValue, Icon, Label, TextField } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';
import { useId } from 'react';

export default function MinimalComposition() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 320 }}>
      <Label htmlFor={id}>Contract</Label>
      <FileField>
        <TextField>
          <FileFieldTrigger variant='secondary' appearance='ghost'>
            <FileFieldInput id={id} name='contract' accept='.pdf' />
            Choose file
          </FileFieldTrigger>
          <FileFieldValue placeholder='No file chosen' />
          <FileFieldClear square aria-label='Clear contract'>
            <Icon size='xs'><XIcon /></Icon>
          </FileFieldClear>
        </TextField>
      </FileField>
    </div>
  );
}
```
<!-- /example -->

## Свой компонент

Минимальная композиция выше показывает части на своих местах. В приложении соберите их один раз в своём файле, со своим набором иконок и своими формулировками, и импортируйте этот компонент везде. `MyFileField` передаёт свои пропсы нативному `FileFieldInput` и называет кнопку очистки через `clearLabel`. См. [Рецепты компонентов](../../recipes.md).

<!-- example: file-field/recipe.tsx -->
```tsx
import {
  FileField,
  FileFieldClear,
  FileFieldInput,
  FileFieldTrigger,
  FileFieldValue,
  Icon,
  Label,
  TextField,
  type FileFieldInputProps,
  type FileFieldProps,
} from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';
import { ReactNode, useId } from 'react';

interface MyFileFieldProps extends FileFieldInputProps {
  trigger: ReactNode
  clearLabel: string
  placeholder?: string
  onChangeFiles?: FileFieldProps['onChangeFiles']
}

export function MyFileField({ trigger, clearLabel, placeholder, onChangeFiles, disabled, ...props }: MyFileFieldProps) {
  return (
    <FileField disabled={disabled} onChangeFiles={onChangeFiles}>
      <TextField>
        <FileFieldTrigger variant='secondary' appearance='ghost'>
          <FileFieldInput {...props} />
          {trigger}
        </FileFieldTrigger>
        <FileFieldValue placeholder={placeholder} />
        <FileFieldClear square aria-label={clearLabel}>
          <Icon size='xs'><XIcon /></Icon>
        </FileFieldClear>
      </TextField>
    </FileField>
  );
}

export default function Recipe() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 320 }}>
      <Label htmlFor={id}>Portfolio</Label>
      <MyFileField
        id={id}
        name='portfolio'
        accept='.pdf'
        trigger='Choose file'
        placeholder='No file chosen'
        clearLabel='Clear portfolio'
      />
    </div>
  );
}
```
<!-- /example -->

## Обязательные части

- `FileField`: корень, который читает файлы своего поля
- `FileFieldTrigger`: `<label>`, по которому кликает пользователь, в стиле Button
- `FileFieldInput`: нативное файловое поле внутри триггера

## Необязательные части

- `FileFieldValue`: имена файлов или плейсхолдер, пока их нет
- `FileFieldClear`: кнопка, которая очищает поле

## Порядок композиции

1. `FileField`
2. `TextField` для вида поля ввода, [FileTarget](../file-target/) для области, которая принимает перетащенные и вставленные файлы, или ничего для одной кнопки
3. `FileFieldTrigger`, внутри `FileFieldInput` и текст или иконка триггера
4. `FileFieldValue`, затем `FileFieldClear`

## Варианты

- Один файл или несколько через `multiple` на `FileFieldInput`; типы, которые предлагает окно выбора, — через `accept`, камера на телефонах — через `capture`. FileTarget внутри поля следует `accept` и `multiple` поля.
- Одна кнопка, поле внутри `TextField` или FileTarget с триггером внутри
- Размер, цвет и заливка триггера через `size`, `variant` и `appearance`, как у Button; внутри `TextField` размер следует полю, и триггер прилегает к его краю. Одна иконка — через `square` и `aria-label` на поле.
- Отключённое состояние через `disabled` на `FileField`: поле, триггер, кнопка очистки и FileTarget внутри
- Обязательное и невалидное состояние через `required`, `aria-invalid` и `setCustomValidity` на `FileFieldInput`, как у нативного файлового поля
- Файлы, которые отправляет форма: `name` на поле, файлы хранит поле. Файлы, которые вы загружаете сразу: без `name`, файлы хранит ваше состояние, см. [Паттерны](./patterns.md)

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

- `onChangeFiles` вызывается, когда пользователь выбирает файлы, когда FileTarget внутри поля кладёт в поле перетащенные или вставленные файлы, когда `FileFieldClear` очищает поле, и с `[]`, когда сброс формы очищает его. Повторный выбор тех же файлов или закрытие окна без выбора ничего не сообщает.
- Новый выбор, бросок или вставка заменяет файлы, как у нативного файлового поля. Чтобы добавлять файлы к уже выбранным, храните их в своём состоянии.
- Брошенные или вставленные на FileTarget внутри поля файлы, которым не соответствует `accept`, уходят в его `onRejectFiles`, а остальные — в поле. Когда поле принимает один файл, а пришло несколько, в `onRejectFiles` уходят все.
- `accept` фильтрует окно выбора, а не файлы: некоторые платформы позволяют выбрать любой файл. Проверяйте тип и размер в `onChangeFiles`.
- Поле не может убрать один из своих файлов, как и нативное файловое поле: `FileFieldClear` очищает его целиком. Когда пользователь должен убирать файлы по одному, храните их в своём состоянии, загружайте своим кодом и не ставьте полю `name`.
- Контролируемого `files` нет: файловое поле заполняет пользователь, поэтому источник истины — само поле.

## Типичные ошибки

- `FileFieldInput` вне `FileFieldTrigger`: тогда клик по триггеру ничего не открывает, а поле появляется голым нативным контролом.
- FileTarget без триггера: перетаскивание доступно только пользователям указателя, поэтому пользователям клавиатуры и скринридеров нужен триггер, чтобы выбрать файлы.
- Скрывать поле самостоятельно через `display: none`: оно выпадает из порядка Tab, и обязательное поле не может показать своё сообщение. Поле уже визуально скрыто.
- `FileFieldClear` без имени: своей подписи у неё нет, поэтому дайте ей `aria-label`, например «Очистить резюме».
- Брать файлы для отправки только из своего состояния: они есть в самом поле, поэтому `new FormData(form)` уже содержит их под его `name`.
