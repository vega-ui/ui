# CheckboxCard: доступность

## Подписи

- Корень — это `<label>`, поэтому, как у нативной подписи, весь текст карточки, заголовок вместе с описанием, становится доступным именем чекбокса.
- Каждая часть внутри карточки рендерит `<span>`: в подписи допустимо только фразовое содержимое. `CheckboxCardTitle` — не заголовок документа, поэтому карточки ничего не добавляют в навигацию по заголовкам. Если группе карточек нужен заголовок, поставьте его над группой.
- Чтобы имя было коротким, а описание озвучивалось отдельно, направьте `aria-labelledby` у `CheckboxCardControlInput` на заголовок, а `aria-describedby` — на описание:

```tsx
import { useId } from 'react';
import {
  CheckboxCard,
  CheckboxCardContent,
  CheckboxCardControl,
  CheckboxCardControlInput,
  CheckboxCardDescription,
  CheckboxCardTitle,
  CheckboxCheckedIcon,
  CheckboxIndicator,
} from '@vega-ui/react';
import { CheckIcon } from '@vega-ui/icons';

function BackupsCard() {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <CheckboxCard>
      <CheckboxCardContent>
        <CheckboxCardTitle id={titleId}>Daily backups</CheckboxCardTitle>
        <CheckboxCardDescription id={descriptionId}>Snapshots are kept for 30 days.</CheckboxCardDescription>
      </CheckboxCardContent>
      <CheckboxCardControl>
        <CheckboxCardControlInput name='backups' aria-labelledby={titleId} aria-describedby={descriptionId} />
        <CheckboxIndicator>
          <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
        </CheckboxIndicator>
      </CheckboxCardControl>
    </CheckboxCard>
  );
}
```

## Поведение клавиатуры

<!-- AUTO-GENERATED:KEYBOARD:start -->
| Клавиша | Действие |
| --- | --- |
| <kbd>Space</kbd> | Отмечает или снимает отметку с карточки в фокусе. Вся карточка — один нативный чекбокс. |
| <kbd>Tab</kbd> / <kbd>Shift</kbd> + <kbd>Tab</kbd> | Переносит фокус на следующую или предыдущую карточку. Каждая карточка — отдельная остановка табуляции. |
<!-- AUTO-GENERATED:KEYBOARD:end -->

- Вся карточка должна оставаться понятной, когда фокус приходит на сам чекбокс.

## Поведение фокуса

- Фокус должен быть виден на интерактивной поверхности карточки или на контроле.
- Отключённые карточки не должны выглядеть фокусируемыми.

## Семантика для скринридеров

- Итоговая семантика — семантика чекбокса, а не обычной карточки.
- `indeterminate` должно восприниматься как смешанное состояние.

## Риски доступности

- обнаружимым остаётся только визуальный индикатор, а окружающее содержимое кажется неактивным
- карточки-чекбоксы используются для выбора одного варианта
- смысл чекбокса скрыт за декоративным маркетинговым контентом
