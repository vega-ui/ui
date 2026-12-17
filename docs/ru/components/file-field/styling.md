# FileField: стилизация

## Обзор

`FileFieldTrigger` и `FileFieldClear` стилизуются классами [Button](../button/). Внутри [TextField](../text-field/) триггер и `FileFieldClear` без собственного `size` берут размер поля из унаследованных `--button-size`, `--button-padding-inline`, `--button-font-size` и `--button-line-height`, которые задаёт поле, `FileFieldValue` берёт его отступы и размер текста из `--input-padding-inline`, `--input-font-size` и `--input-line-height`, а `FileFieldClear` прозрачный; вне поля — значения `md`; поле показывает ошибку и отключённый вид файлового поля. `FileFieldTarget`, как любой [FileTarget](../file-target/), ничего не рисует: задайте ему свой вид через его `data-dragging`, `data-rejecting` и `data-disabled`.

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--focus-color` | `FileFieldTrigger` | Цвет кольца фокуса, которое триггер рисует для своего поля. |
| `--color-error` | `FileFieldTrigger` | Обводка невалидного поля у одиночного триггера. |

Триггер и кнопка очистки также читают цветовые переменные [Button](../button/styling.md).

## Переменные на уровне частей

- `FileField` — обычный блок; раскладку частей задают `TextField` или `FileFieldTarget` вокруг них. Одиночный триггер сохраняет свою ширину, как нативный файловый input.
- У `FileFieldTrigger` есть `position: relative`, поэтому визуально скрытое поле остаётся внутри него.
- `FileFieldValue` занимает свободную ширину, обрезает длинный текст многоточием и рисует плейсхолдер цветом `--label-tertiary`.

## Взаимодействие состояний и вариантов

- `:has(input:disabled)` на триггере, `<label>` вокруг поля, даёт ему отключённый вид.
- `:has(:focus-visible)` на триггере рисует кольцо фокуса поля.
- `[data-square]` на триггере делает его квадратным, как квадратную кнопку.
- `:has(input:user-invalid)`: триггер — прямой потомок `FileField` — получает обводку ошибки в 1px, а внутри `TextField` ошибку показывает поле. Внутри `FileFieldTarget` стилизуйте ошибку сами, например `.photoTarget:has(input:user-invalid)`.
- На `FileFieldTarget` `[data-dragging]` отмечает принимаемые файлы над ним, `[data-rejecting]` — перетаскиваемые файлы, которые он не может принять, а `[data-disabled]` — отключённое поле.
- `[data-placeholder]` на `FileFieldValue` отмечает плейсхолдер, а `[data-disabled]` приглушает его в отключённом поле.
- `[hidden]` на `FileFieldClear` скрывает её, пока поле пустое.

## Примеры

Вид `FileFieldTarget` из [примера с фото](./patterns.md#файлы-брошенные-на-область): пунктирная рамка, которая окрашивается в основной цвет, пока над ним фото, и в цвет ошибки, пока перетаскиваемые файлы не являются изображениями.

<!-- example: file-field/examples.css -->
```css
.photoTarget {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-6);
  padding: var(--spacing-16);
  border: 1px dashed var(--border-color);
  border-radius: var(--radius-5);
  color: var(--label-secondary);
  text-align: center;
  transition: border-color var(--transition-state-delay) ease,
              background-color var(--transition-state-delay) ease;
}

.photoTarget:where([data-dragging]) {
  border-style: solid;
  border-color: var(--color-primary-500);
  background-color: color-mix(in oklch, var(--color-primary-500) 8%, transparent);
}

.photoTarget:where([data-rejecting]) {
  border-color: var(--color-error);
  background-color: color-mix(in oklch, var(--color-error) 8%, transparent);
}

.photoTarget:where([data-disabled]) {
  opacity: var(--disabled-opacity);
}

.photoTarget:where([data-disabled]) * {
  --disabled-opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
  .photoTarget {
    transition: none;
  }
}
```
<!-- /example -->

Тот же `FileFieldTarget` в одну строку для узкой раскладки и свой стиль плейсхолдера:

<!-- example: file-field/styling-examples.css -->
```css
.compactTarget {
  flex-direction: row;
  padding: var(--spacing-8);
}

.compactTarget:where([data-dragging]) {
  border-style: solid;
}

.mutedValue:where([data-placeholder]) {
  font-style: italic;
}
```
<!-- /example -->

## Что не переопределять

- Не показывайте и не перемещайте `FileFieldInput`: он остаётся внутри триггера, чтобы клик, фокус и сообщение обязательного поля попадали туда, куда смотрит пользователь.
- Не ставьте полю `display: none`: оно выпадает из порядка Tab и из валидации формы.
- Не показывайте `FileFieldClear`, пока она `hidden`: очищать нечего.
- Не убирайте кольцо фокуса триггера: это единственный признак, что фокус у поля.
