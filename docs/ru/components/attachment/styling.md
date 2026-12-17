# Attachment: стилизация

## Обзор

`Attachment` — залитая строка со скруглением и заливками других поверхностей библиотеки. `AttachmentThumbnail` — квадрат с меньшим скруглением и вторичной заливкой под иконкой; `AttachmentImage` закрывает его с тонкой рамкой, когда изображение загрузилось.

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--attachment-thumbnail-size` | `AttachmentThumbnail` | Ширина и высота миниатюры. |
| `--icon-size` | `AttachmentThumbnail` | Размер `Icon` без своего `size` внутри миниатюры: треть миниатюры, как в квадратной `Button`. |

## Переменные на уровне частей

- `Attachment`: раскладка строки, внутренние отступы, промежуток, скругление и заливка; заливки при наведении и нажатии у ссылки или кнопки; обводка ошибки с `aria-invalid='true'`.
- `AttachmentThumbnail`: размер, скругление и заливка; позиционирована, так что наложение, например значок воспроизведения, может лежать поверх изображения.
- `AttachmentImage`: закрывает миниатюру с `object-fit: cover` и тонкой рамкой; `data-status` — `initial`, `loaded` или `error`.

## Взаимодействие состояний и вариантов

- Строка, отрисованная ссылкой или кнопкой через `asChild`, при наведении берёт `--fills-tertiary-strong`, при нажатии `--fills-tertiary-stronger` и кольцо фокуса как у `Button`.
- `aria-invalid='true'` на строке рисует внутреннюю обводку цветом `--color-error`.
- `aria-busy` ничего не меняет во внешнем виде; его показывает ваш `Progress`.
- `data-status='loaded'` на `AttachmentImage` показывает изображение поверх заливки и иконки миниатюры; при `initial` и `error` изображение скрыто, а иконка остаётся. Сквозь прозрачное изображение они видны.

## Примеры

Класс примера: превью изображения с кнопкой удаления поверх него.

<!-- example: attachment/examples.css -->
```css
.attachmentPreview {
  position: relative;
  padding: 0;
  background-color: transparent;
}

.attachmentPreview .attachmentPreviewImage {
  --attachment-thumbnail-size: var(--spacing-44);

  width: auto;
  aspect-ratio: 4 / 3;
  border-radius: inherit;
}

.attachmentPreview .attachmentPreviewRemove {
  --button-size: 24px;
  --button-br-ratio: 0.5;
  --button-color: var(--color-white);
  --button-color-hover: var(--color-white);
  --button-color-active: var(--color-white);
  --button-background-color: color-mix(in oklch, var(--color-black) 55%, transparent);
  --button-background-color-hover: color-mix(in oklch, var(--color-black) 70%, transparent);
  --button-background-color-active: color-mix(in oklch, var(--color-black) 80%, transparent);

  position: absolute;
  inset-block-start: var(--spacing-3);
  inset-inline-end: var(--spacing-3);
}
```
<!-- /example -->

<!-- example: attachment/styling-examples.css -->
```css
.largeThumbnail {
  --attachment-thumbnail-size: var(--spacing-28);
}

.squareThumbnail {
  border-radius: var(--radius-1);
}
```
<!-- /example -->

## Не переопределяйте

- Не показывайте `AttachmentImage` до `data-status='loaded'`: медленное или битое изображение закроет иконку пустотой.
- Не давайте строке переноситься: имя сжимается с многоточием, а действия остаются на месте.
- Не отмечайте неудачную загрузку только цветом; оставляйте текст ошибки.
