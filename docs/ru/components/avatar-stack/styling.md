# AvatarStack: стилизация

## Обзор

Стилизация `AvatarStack` намеренно минимальна. Корень задаёт горизонтальную раскладку и переменные аватаров для своих `size` и `variant`, а эффект перекрытия создают маска и внешние отступы `AvatarStackItem`.

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--avatar-size` | элементы, расчёт перекрытия | размер аватара, задаётся корнем для его `size`; также база для перекрытия и раздвигания при наведении |
| `--avatar-background-color`, `--avatar-color` | элементы | цвета аватара, задаются корнем для его `variant` |
| `--avatar-stack-item-gap` | расчёт перекрытия элементов | внутреннее смещение перекрытия |

## Переменные на уровне частей

### Корень

Корень использует `display: flex`. У него есть `data-size` и `data-variant`, и он задаёт для них `--avatar-size`, `--avatar-background-color` и `--avatar-color`; элементы наследуют эти переменные.

### Элемент

Все элементы, кроме первого, вычисляют радиальную маску из `--avatar-size` и создают вырез перекрытия. При наведении маска временно снимается и добавляется горизонтальный отступ.

## Взаимодействие состояний и вариантов

- размер и вариант берутся из переменных, которые задаёт корень; `size` или `variant` на элементе задают их на этом элементе и важнее стека
- наведение меняет отступы перекрытия у элемента под курсором и его соседа

## Примеры

### Размеры стека

<!-- example: avatar-stack/small-overlapping-avatars.tsx -->
```tsx
import { AvatarFallback, AvatarStack, AvatarStackItem, Text } from '@vega-ui/react';

const sizes = ['xs', 'sm', 'md', 'lg'];
const people = [
  { name: 'Maria Chen', initials: 'MC' },
  { name: 'Omar Haddad', initials: 'OH' },
  { name: 'Lena Fischer', initials: 'LF' },
];

export default function SmallOverlappingAvatars() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
      {sizes.map((size) => (
        <div key={size} style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <Text textStyle='body-sm' style={{ width: 'var(--spacing-12)', color: 'var(--label-secondary)' }}>{size}</Text>
          <AvatarStack size={size} role='group' aria-label={`Team members, size ${size}`}>
            {people.map((person) => (
              <AvatarStackItem key={person.name} role='img' aria-label={person.name}>
                <AvatarFallback>{person.initials}</AvatarFallback>
              </AvatarStackItem>
            ))}
          </AvatarStack>
        </div>
      ))}
    </div>
  );
}
```
<!-- /example -->

## Что не переопределять

- не смешивайте размеры аватаров в одной стопке
- не убирайте маску перекрытия, не пересмотрев поведение отступов
