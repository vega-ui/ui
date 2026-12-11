# Separator Accessibility

## Labeling

- `Separator` is usually unlabeled and decorative.

## Keyboard Behavior

- `Separator` has no keyboard behavior.

## Focus Behavior

- `Separator` is not focusable.

## Screen Reader Semantics

- The component renders a native `<hr>`, which has the implicit `separator` role and a horizontal orientation. A vertical separator adds `aria-orientation='vertical'`.
- Pass `aria-hidden` (or `role='none'`) to a purely decorative line, for example between the options of a radio group.
- It communicates structural separation, but not a named region or heading.

## Form Semantics

- `Separator` can visually divide form sections, but it does not replace `Fieldset` or `FieldsetLegend`.

## Accessibility Risks

- using only a separator where a heading or legend is needed
- rendering decorative dividers so frequently that they add noise without structure
