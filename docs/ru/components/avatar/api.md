# Avatar: API

## Пропсы корня


<!-- AUTO-GENERATED:ROOT_API:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLSpanElement>` | — | Нет | Ref, передаваемый на корневой элемент `span` аватара. Даёт доступ к DOM-узлу, например для фокуса или измерений. |
| `size` | `AvatarSize` | — | Нет | Определяет размер аватара. Влияет и на контейнер, и на вложенное содержимое (изображение, инициалы и т. д.). Без него аватар берёт наследуемый `--avatar-size` из `AvatarStack`, а иначе размер `md`. |
| `variant` | `AvatarVariant` | — | Нет | Визуальный вариант аватара. Позволяет различать роли, типы или контексты. 'primary': визуальный стиль по умолчанию; 'secondary': альтернативный или менее заметный стиль. Без него аватар берёт наследуемые `--avatar-background-color` и `--avatar-color` из `AvatarStack`, а иначе цвета `primary`. |

Также принимает все атрибуты `<span>`.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Дочерние части

- `AvatarImage`: изображение.
- `AvatarFallback`: текстовый запасной вариант.
- `AvatarIcon`: запасная иконка.

### `AvatarIcon`

<!-- AUTO-GENERATED:PART_API:AvatarIcon:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `size` | `IconSize` | — | Нет | Предопределённый токен размера иконки. Может быть переопределён явными шириной и высотой. |
| `ref` | `Ref<SVGSVGElement>` | — | Нет | Ref на SVG-элемент |
| `strokeWidth` | `number` | — | Нет | Толщина обводки линий и фигур SVG (в px или pt). |
| `children` | `ReactNode` | — | Да | Содержимое иконки. Принимает: иконки из `@vega-ui/icons`; собственный встроенный SVG; компоненты иконок сторонних библиотек (например, Lucide, Tabler) |

Также принимает все HTML-атрибуты.
<!-- AUTO-GENERATED:PART_API:AvatarIcon:end -->

### `AvatarFallback`

<!-- AUTO-GENERATED:PART_API:AvatarFallback:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | — | Нет | Если true, рендерит текст как дочерний компонент через `Slot`. Полезно для совместимости с нативными элементами или другими компонентами. |
| `ref` | `Ref<HTMLSpanElement>` | — | Нет | Ref на нижележащий `<span>` или элемент в слоте. Полезен для измерений, фокуса или работы с DOM. |

Также принимает все атрибуты `<span>`.
<!-- AUTO-GENERATED:PART_API:AvatarFallback:end -->

### `AvatarImage`

<!-- AUTO-GENERATED:PART_API:AvatarImage:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLImageElement>` | — | Нет | Ref на нативный элемент `<img>`. Полезен для прямого доступа к DOM, отслеживания загрузки или анимаций. |
| `fallbackSrc` | `string` | — | Нет | URL резервного изображения, которое показывается, если основное не загрузилось. Позволяет аватару корректно деградировать, когда основной источник недоступен. |

Также принимает все атрибуты `<img>`.
<!-- AUTO-GENERATED:PART_API:AvatarImage:end -->

## Типы

- `AvatarProps`
- `AvatarImageProps`
- `AvatarFallbackProps`
- `AvatarIconProps`
- `AvatarSize`
- `AvatarVariant`

## Модель состояния

- С точки зрения API компонента `Avatar` не имеет состояния.
- Что показывать — изображение, запасной текст или иконку, — определяет содержимое, которое передаёт потребитель.
- `size` и `variant` отражаются в `data-size` и `data-variant`, когда они переданы. Без них аватар следует окружающему `AvatarStack` через `--avatar-size`, `--avatar-background-color` и `--avatar-color`, а иначе он `md` и `primary`.
