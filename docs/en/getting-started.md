# Getting started

Install the packages, connect the styles and the theme, and render your first component.

## Requirements

- `react` and `react-dom` `^19.0.0`
- a bundler that loads CSS imported from packages, such as Vite, webpack or Next.js

## Install

```bash
pnpm add @vega-ui/react @vega-ui/theme-core
```

- `@vega-ui/react`: the components and their stylesheet.
- `@vega-ui/theme-core`: the light and dark themes. Components read their colors, surfaces and text from its variables, so without it they render unstyled.

Components draw no icons of their own: parts such as `SelectIcon` or `CheckboxCheckedIcon` show the icon you pass as children, so any icon set works, or your own SVG. The examples use `@vega-ui/icons`, a set built on `lucide-react`; it is optional, install it to use the same icons:

```bash
pnpm add @vega-ui/icons
```

To write each icon once, compose the parts in your own components, as in [Component recipes](./recipes.md).

Install `@vega-ui/i18n` as well when the app uses calendar systems or the date helpers directly. See [Dates and calendar systems](./i18n.md#install).

## Connect Styles

Components do not import their CSS. Import the theme and the stylesheet once, at the app entry point, theme first:

```tsx
import '@vega-ui/theme-core';
import '@vega-ui/react/style.css';
```

With CSS layers, declare the order first and import the library into its own layers, so app styles win regardless of specificity:

```css
@layer theme, library, app;

@import url('@vega-ui/theme-core') layer(theme);
@import url('@vega-ui/react/style.css') layer(library);
```

Styles outside any layer win over every layer, so app styles can also stay unlayered.

### Styles Per Component

To load only the CSS of the components a page uses, import their files instead of `style.css`. Each file brings the styles of the components it builds on:

```tsx
import '@vega-ui/theme-core';
import '@vega-ui/react/Button/style.css';
import '@vega-ui/react/Select/style.css';
```

These files put their rules in the `ui` layer, so the order of the imports does not matter, and any app style outside a layer wins over them. This includes resets such as `* { margin: 0; padding: 0 }`: they would strip the padding and borders of the components. Put a reset in a layer declared before `ui`:

```css
@layer reset, ui;

@layer reset {
  * { margin: 0; padding: 0; }
}
```

Use either `style.css` or the component files, not both. `ColorPicker`, `FileTarget` and `Slot` have no styles of their own and no file.

## Apply A Theme

The theme variables are defined on the `.light` and `.dark` classes. Put the class on the root element:

```html
<html class="light">
```

Keep it on `<html>` or `<body>`, not on an inner wrapper. `Dialog`, `Drawer` and `Sheet` render into `document.body`, outside the app tree, and only pick up a theme set on an ancestor of `body`.

To switch the theme, replace the class. Custom themes are described in [Themes](./styling/themes.md).

Controls change their colors with a transition on hover and focus, and the same transitions run when the theme changes: the controls fade into the new theme while the rest of the page switches at once. To switch everything at once, turn transitions off for the moment of the switch:

```ts
const setTheme = (theme: 'light' | 'dark') => {
  const pause = document.createElement('style');
  pause.textContent = '*, *::before, *::after { transition: none !important }';
  document.head.append(pause);

  document.documentElement.classList.remove('light', 'dark');
  document.documentElement.classList.add(theme);

  getComputedStyle(document.documentElement).color;
  pause.remove();
};
```

Reading a computed style applies the new theme while transitions are off. With `next-themes`, the `disableTransitionOnChange` prop of `ThemeProvider` does the same.

## Fonts

The default font stack is `Montserrat, Arial, sans-serif`. The library does not load Montserrat: without it in the app, text falls back to Arial.

Load Montserrat in the app, or set your own stack:

```css
:root {
  --font-family: Inter, system-ui, sans-serif;
}
```

Headings follow `--font-family`. Code uses `--code-font-family`. See [Typography](./styling/typography.md).

## First Component

```tsx
import { Button } from '@vega-ui/react';

export function App() {
  return <Button>Save changes</Button>;
}
```

Each component also has its own entry point, such as `@vega-ui/react/Button`. Only these first-level paths are public: deeper paths such as `@vega-ui/react/Select/contexts` resolve, but they are internal files and can change in any release.

For Next.js and server rendering, see [Next.js and SSR](./nextjs.md).

## Common Mistakes

- Only `@vega-ui/react/style.css` is imported: without `@vega-ui/theme-core` the variables are undefined.
- The theme class is on an inner wrapper: `Dialog`, `Drawer` and `Sheet` open without a theme.
- Montserrat is not loaded and the font stack is not replaced: text renders in Arial.
- An example is copied with its `@vega-ui/icons` imports, but the package is not installed: the build fails to resolve it.

## Working On The Library

```bash
pnpm install
pnpm storybook
pnpm test
pnpm docs:validate
```

- `pnpm storybook`: the component playground.
- `pnpm test`: the tests of every package; component tests run in Chromium, Firefox and WebKit.
- `pnpm --filter @vega-ui/react test`: the component tests only.
- `pnpm docs:validate`: checks the structure of the documentation.
