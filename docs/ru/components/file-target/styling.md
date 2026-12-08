# FileTarget: стилизация

## Обзор

У `FileTarget` нет ни собственного вида, ни собственного класса: стилизуйте его своим классом и его data-атрибутами. Пометки следуют за перетаскиванием, поэтому пунктирная область, обводка вокруг ячейки изображения или подсказка поверх окна чата видны, только пока над целью файлы.

## Публичные CSS-переменные

`FileTarget` не читает CSS-переменных. Примеры используют токены темы:

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--border-color` | `.fileTargetArea` | Пунктирная граница в покое. |
| `--color-primary-500` | `.fileTargetArea`, `.fileTargetWell`, `.fileTargetDropHint` | Граница, обводка и подкраска, пока над целью тащат файлы, которые она может принять. |
| `--color-error` | `.fileTargetArea` | Граница, пока перетаскиваемые файлы нельзя принять. |
| `--background-color` | `.fileTargetDropHint` | Основа подсказки, закрывающей окно чата. |

## Переменные на уровне частей

- `FileTarget` — обычный `div` без стилей или элемент, который вы передаёте через `asChild`.
- Подсказка поверх цели, как у окна чата, — ваш элемент внутри неё с `position: absolute`, `pointer-events: none` и `aria-hidden`, который показывает пометка цели.

## Взаимодействие состояний и вариантов

- `[data-dragging]`: над целью тащат файлы, которые она может принять.
- `[data-rejecting]`: перетаскиваемые файлы нельзя принять по типам или количеству. Не появляется, когда типы неизвестны или `accept` называет расширения; тогда файлы сортируются при броске.
- `[data-disabled]`: цель отключена; `FileFieldTarget` — ещё и своим `FileField` или его полем.
- Пометки никогда не появляются вместе, и обе исчезают, когда файлы уходят с цели или брошены.

## Примеры

Классы примеров: пунктирная область, обводка вокруг ячейки изображения и подсказка поверх окна чата.

<!-- example: file-target/examples.css -->
```css
.fileTargetArea {
  display: grid;
  justify-items: center;
  gap: var(--spacing-4);
  padding: var(--spacing-14) var(--spacing-12);
  border: 1px dashed var(--border-color);
  border-radius: var(--radius-5);
  text-align: center;
  transition: border-color var(--transition-state-delay) ease, background-color var(--transition-state-delay) ease;
}

.fileTargetArea:where([data-dragging]) {
  border-style: solid;
  border-color: var(--color-primary-500);
  background-color: color-mix(in oklch, var(--color-primary-500) 8%, transparent);
}

.fileTargetArea:where([data-rejecting]) {
  border-color: var(--color-error);
  background-color: color-mix(in oklch, var(--color-error) 8%, transparent);
}

.fileTargetArea:where([data-disabled]) {
  --text-color: var(--disable-text-color);
  color: var(--disable-text-color);
  border-color: transparent;
  background-color: var(--disable-background-color);
}

.fileTargetWell {
  border-radius: var(--radius-5);
  outline: 2px solid transparent;
  outline-offset: var(--spacing-2);
  transition: outline-color var(--transition-state-delay) ease;
}

.fileTargetWell:where([data-dragging]) {
  outline-color: var(--color-primary-500);
}

.fileTargetChat {
  position: relative;
}

.fileTargetDropHint {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: var(--spacing-3);
  border: 1px solid var(--color-primary-500);
  border-radius: inherit;
  background-color: color-mix(in oklch, var(--color-primary-500) 10%, var(--background-color));
  color: var(--color-primary-500);
  font-size: var(--text-font-size-2);
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--transition-state-delay) ease;
}

.fileTargetChat:where([data-dragging]) .fileTargetDropHint {
  opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
  .fileTargetArea,
  .fileTargetWell,
  .fileTargetDropHint {
    transition: none;
  }
}
```
<!-- /example -->

## Что не переопределять

- Не показывайте вид перетаскивания через `:hover`: он не отличает перетаскивание файлов от проходящего мимо курсора, а вид должен следовать `[data-dragging]`, чтобы совпадать с броском, который разрешает браузер.
- Не давайте подсказке поверх цели ловить курсор: с `pointer-events` на ней перетаскивание уходит с цели, и пометки пропадают.
- Не прячьте `FileFieldTrigger` внутри цели до перетаскивания: это единственный способ дать файлы без перетаскивания.
