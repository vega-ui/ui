# Styling

This section documents the global styling model behind VegaUI. Read it before the Styling page of a component.

## Scope

- [Tokens](./tokens.md): global design tokens from `@vega-ui/tokens-core`
- [Themes](./themes.md): light and dark theme layers from `@vega-ui/theme-core`
- [Typography](./typography.md): fonts, text styles, headings and control text
- [CSS variables](./css-variables.md): how global and component variables are composed in real apps

## Source Of Truth

- `packages/tokens/src/*.css`: raw token definitions
- `packages/theme/src/*.css`: semantic theme layers
- `packages/ui/src/**/style.module.css`: component-level override points

## Mental Model

Use the styling system in this order:

1. import global tokens
2. apply a theme class such as `.light` or `.dark`
3. consume semantic variables in components
4. use component-local `--component-*` variables only for targeted overrides

## State Attributes

Style a state by what the element already exposes: an ARIA attribute such as `[aria-selected='true']`, `[aria-expanded='true']`, `[aria-checked='true']` or `[aria-disabled='true']`, or a native state such as `:disabled`, `:checked` or `[hidden]`. A component adds a `data-*` attribute only when the element has no ARIA attribute or pseudo-class for that state, like `data-active` on the option the list points to or `data-dragging` on a file target.

- A boolean `data-*` attribute is present while the state is on and absent otherwise; it never holds `"true"` or `"false"`. Select it with `[data-active]` and `:not([data-active])`.
- The name of an attribute matches the prop it comes from: `indeterminate` gives `data-indeterminate`, `size` gives `data-size='md'`.
- `Toggle` and `ToggleGroupToggle` are the exception: they keep `data-pressed` next to `aria-pressed` or `aria-checked`, so one selector covers both modes.
- Attributes that a component's Styling page does not list are internal and may change.

```css
.settingsTabs [role='tab'][aria-selected='true'] {
  font-weight: 600;
}

.regionList [role='option'][data-active] {
  outline: 1px solid var(--focus-color);
}
```
