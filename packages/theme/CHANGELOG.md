# @vega-ui/theme-core

## 3.1.0

### Minor Changes

- b7d3a6b: - The fill state tokens are renamed by strength instead of state: `--fills-<level>-hover` is now `--fills-<level>-strong` and `--fills-<level>-active` is now `--fills-<level>-stronger`, for `primary`, `secondary`, `tertiary` and `quaternary`. The old names are removed; replace them in your CSS and theme overrides.
  - In the light theme `--fills-tertiary` is stronger than `--fills-quaternary` (7% instead of 4%), so the fill steps differ in both themes.
  - `Button` takes `variant='neutral'`. Its `ghost` rests on `--fills-tertiary`, the fill of text fields, and every appearance uses `--fills-tertiary-strong` on hover and `--fills-tertiary-stronger` on press; `fill` is a solid gray with inverse text.
  - `Radio` and `Switch` no longer shrink in a flex row next to long text, matching the native radio.

## 3.0.0

### Major Changes

- 15fa842: A disabled control keeps its own look and is dimmed, instead of turning into the same gray plate that looked like an enabled secondary ghost button or a filled field.

  - `@vega-ui/tokens-core` adds `--disabled-opacity` (`0.6`). Every disabled control and item reads it: AccordionTrigger, Button in every variant and appearance, Toggle, ToggleGroupToggle, TextField, TextArea, Select, Checkbox, CheckboxCard, Radio, Switch, Slider and its thumbs, SegmentedControl, TabsTab, Option, MenuItem, TreeItemLabel, GridItem, PinFieldSlot, FileFieldValue, WheelPicker columns and options, ColorArea, ColorSlider and ColorSwatchPickerItem. A checked Checkbox, an on Switch and a pressed Toggle stay recognizable while disabled. Set the variable on `:root`, a class or a parent to change the strength.
  - A button with `aria-disabled` stays focusable and returns to full opacity while it shows the focus ring, so the ring is not dimmed.
  - A disabled TextField, CheckboxCard, Slider or WheelPicker column sets `--disabled-opacity: 1` inside, so a disabled part in it, such as a password toggle, is not dimmed twice.
  - Hover no longer changes the background of a disabled TextField, TextArea, Select, PinField slot or CheckboxCard.
  - **Breaking:** `@vega-ui/theme-core` removes `--disable-text-color`, `--disable-background-color`, `--disable-label-text-color` and `--disable-border-color`. Use `opacity: var(--disabled-opacity)` for a custom disabled style, or `--label-tertiary` for muted text.

- 3e998c5: `--text-color-inverce` is renamed to `--text-color-inverse`.

  Breaking: themes that set `--text-color-inverce` must set `--text-color-inverse` instead.

- 1cd2af9: - **Breaking:** `.light` and `.dark` set `color: var(--text-color)`, `font-family: var(--font-family)` and the `body` text style (16px on a 26px line), so text inside the themed element inherits them. `Text` and `Heading` no longer set these themselves. A custom theme class used instead of `.light` or `.dark` sets them too, or goes next to one of them.
  - The theme defines the VegaUI text styles: tokens `--text-<style>-font-size`, `--text-<style>-line-height`, `--text-<style>-font-weight` and `--text-<style>-letter-spacing` for `caption`, `body-sm`, `body`, `body-lg`, `label-sm`, `label`, `label-lg`, `title-sm`, `title`, `title-lg`, `heading-sm`, `heading`, `heading-lg` and `display`, and a zero-specificity rule for each on `[data-text-style]`, which any element can use. `title-*`, `heading-*` and `display` use `--heading-font-family`.
  - The theme defines controls per size: `--control-<size>-size` (32, 38 and 44px from the spacing tokens), `--control-<size>-font-size` and `--control-<size>-line-height` for `sm`, `md` and `lg`, separate from the text styles.

### Minor Changes

- 2cca41b: The floating surfaces are glass: `PopoverContent`, `MenuContent`, `SelectListbox`, `ComboboxListbox`, `TooltipContent` and `Toast` take the new `--surface-floating-base` (the popover moves to it from `--surface-primary`, the others from `--surface-secondary`), veiled to `--surface-floating-veil` (80%), and blur the content beneath with `--surface-floating-backdrop` (`blur(16px)`). All three are new theme tokens. In the light theme the base is `--surface-secondary`; in the dark theme it is solved from `--fills-tertiary` over `--background-color`, so over the page the glass has the color of a text field. With `prefers-reduced-transparency: reduce` the veil is 100%, the blur is off and the dark base is the field color itself. `DialogContent`, `DrawerContent` and `SheetContent` stay opaque. In the dark theme `--surface-shadow` is a light hairline edge with a soft shadow, so overlays keep a visible edge on dark pages; the light theme shadow is unchanged.
- 9dcbb8e: New `Toast`, `ToastRegion` and `ToastClose`, with `createToastQueue` and `useToastContext`.

  - `createToastQueue<Content>()` makes a queue you keep in a module of your own, with no provider: `add(content, { timeout })` shows a toast from anywhere, React or not, and returns its key, `close(key)` closes it. A toast without `timeout` stays until it is closed.
  - `ToastRegion` shows the toasts of a queue as a named `role="region"` live region in the top layer, mounted before the first toast so the screen reader reads every one. It renders its children once per toast as a template that reads the toast with `useToastContext()`, shows the `limit` newest toasts (3 by default) and keeps the older ones waiting. `placement` puts them at the top or the bottom edge, at the start, centered or at the end (`top-end` by default), always centered on a narrow screen. Over an open modal `<dialog>`, `Dialog`, `Drawer` and `Sheet` included, the region moves into the dialog, so the toasts stay above it and the user can still press them.
  - The timers pause while the pointer or the focus is on the toasts, while the window has no focus and while the tab is hidden, and run on with the time they had left.
  - The toasts stack as a deck that expands while the pointer or the focus is on it. A swipe in one of the `swipeDirections` (by default toward the edge the toasts sit at and the nearer side edge, which follows a right-to-left page) closes a toast once it goes far or fast enough, and resists and springs back the other way; Escape closes the focused toast, and the focus moves to the next one, or back to where it was before the toasts once the last one closes.
  - `Toast` is one toast, `role="status"` by default; pass `role="alert"` for an urgent one and name it with `aria-labelledby`. `ToastClose` closes its toast after your `onClick`, unless it calls `preventDefault`, and takes your own button with `asChild`, like an Undo that also dismisses.
  - The styles move with springs and fall back to a fade with reduced motion. `--toast-inset`, `--toast-gap`, `--toast-peek`, `--toast-br-ratio`, `--toast-radius` and `--toast-shadow` on the region tune the look. The state is in `data-expanded` on the region and `data-index`, `data-front`, `data-status`, `data-swiping`, `data-swipe-direction` with `--toast-index`, `--toast-offset`, `--toast-height`, `--toast-front-height`, `--toast-swipe-x`, `--toast-swipe-y` and `--toast-release-duration` on each toast.
  - `@vega-ui/widgets/toast` is the framework-free queue and widget behind them.
  - `@vega-ui/core` adds `act.restoreFocus()`, which focuses again the element that had the focus before it entered the widget, `act.pauseTimer(name)` and `act.resumeTimer(name)`, which keep the time a timer has left, `act.awaitAnimationsAt(key)`, which answers `browser.animationEnd` with the `key` once the animations of an item have finished, `browser.inactive` and `browser.active` when the window loses or regains the focus or the tab is hidden or shown, and `stayOnTop(container, popover)`, which keeps a popover above the other top layer elements and moves its container into the topmost modal dialog and back.

### Patch Changes

- 5c90e9c: The theme ships as one stylesheet with the tokens inside, so a page loads it in a single request instead of a chain of `@import`s. It now also works from a plain `<link>`, without a bundler: before, the browser could not resolve the `@vega-ui/tokens-core` import and the palette variables stayed undefined. The values are unchanged.
- f04bcd0: Import `@vega-ui/tokens-core` once in the entry instead of in both `light.css` and `dark.css`
- 474692d: **`import '@vega-ui/theme-core'` type-checks under TypeScript 6.** TypeScript 6 checks side-effect imports by default, and the package shipped only CSS, so the import failed with "Cannot find module or type declarations". The package now ships an empty declaration file for its entry.

  **`@vega-ui/widgets` types point at `@vega-ui/core`.** The declarations imported core types from `../../../core/src/index.ts`, a source path that is not published, so every type that came from core resolved to `any` for users. They now import from `@vega-ui/core`.

## 2.5.0

### Patch Changes

- @vega-ui/tokens-core@2.5.0

## 2.4.0

### Patch Changes

- 0bd6953: Fixed separator color
- Updated dependencies [a77ab19]
  - @vega-ui/tokens-core@2.4.0

## 2.3.1

### Patch Changes

- 3858f99: Refactored color system and semantic tokens

  - Updated color palette in `@vega-ui/tokens-core`: revised oklch values across all color scales for better perceptual uniformity
  - Replaced static surface tokens (`surface-ultrathin` … `surface-ultrathick`) with `surface-primary` / `surface-secondary` in both light and dark themes
  - Tweaked fill token chroma/lightness values in light and dark themes for improved contrast
  - Button ghost/transparent hover and active backgrounds now use `oklch(from …)` relative color syntax instead of hardcoded palette steps, making them automatically adapt to any primary/secondary accent color
  - Added Playground story showcasing Badge, Button, Alert, Checkbox, Radio, Avatar, SegmentedControl and Slider in a single view

- Updated dependencies [3858f99]
- Updated dependencies [2fe1a01]
  - @vega-ui/tokens-core@2.3.1

## 2.3.0

### Minor Changes

- 064d8c0: ### @vega-ui/tokens-core

  Complete overhaul of the color palette:

  - Colors migrated from `color-mix(in oklch, var(--color-red) X%, white/black)` to direct `oklch()` values for more predictable perceptual color space
  - Removed intermediate steps (50, 150, 250, 350, 450, 550, 650, 750, 850, 950) — scale simplified to 11 steps: 0–100–200–…–1000

  ### @vega-ui/theme-core

  Complete overhaul of semantic tokens in `light.css` / `dark.css`:

  - Added fill tokens: `--fills-primary/secondary/tertiary/quaternary` with hover/active states
  - Added label tokens: `--label-primary/secondary/tertiary/quaternary`
  - Added surface tokens: `--surface-ultrathin/thin/regular/thick/ultrathick`
  - Added separator tokens: `--separator-opaque/non-opaque`
  - Added border tokens: `--border-color` with hover/active states
  - Added disabled state tokens: `--disable-*`
  - Added color accent tokens: `--color-*-accent-*` — palette is automatically inverted in dark mode
  - Renamed: `--text-inverce-color` → `--text-color-inverce`

  ### @vega-ui/react

  - All components migrated to new semantic tokens from the theme
  - Removed direct color token references in components, replaced with semantic variables

### Patch Changes

- Updated dependencies [f5dd762]
- Updated dependencies [1dc9de6]
- Updated dependencies [064d8c0]
  - @vega-ui/tokens-core@2.3.0

## 2.2.1

### Patch Changes

- 160db7b: Changed surface ultrathin color
- 0260c02: Changed surface thin color
  - @vega-ui/tokens-core@2.2.1

## 2.2.0

### Patch Changes

- @vega-ui/tokens-core@2.2.0

## 2.1.1

### Patch Changes

- @vega-ui/tokens-core@2.1.1

## 2.1.0

### Patch Changes

- @vega-ui/tokens-core@2.1.0

## 2.0.1

### Patch Changes

- @vega-ui/tokens-core@2.0.1

## 2.0.0

### Minor Changes

- eab55a8: The responsive-ui package is no longer supported due to inconsistencies in the overall component design approach

  The components that the responsive ui package contained are easily implemented using the composition of existing ones and do not require the support and development of a separate package

### Patch Changes

- Updated dependencies [31b2b94]
- Updated dependencies [eab55a8]
  - @vega-ui/tokens-core@2.0.0

## 1.14.3

### Patch Changes

- @vega-ui/tokens-core@1.14.3

## 1.14.2

### Patch Changes

- 55809c0: Changed deps
- Updated dependencies [55809c0]
  - @vega-ui/tokens-core@1.14.2

## 1.14.1

### Patch Changes

- @vega-ui/tokens-core@1.14.1

## 1.14.0

### Patch Changes

- @vega-ui/tokens-core@1.14.0

## 1.13.0

### Patch Changes

- @vega-ui/tokens-core@1.13.0

## 1.12.4

### Patch Changes

- @vega-ui/tokens-core@1.12.4

## 1.12.3

### Patch Changes

- @vega-ui/tokens-core@1.12.3

## 1.12.2

### Patch Changes

- @vega-ui/tokens-core@1.12.2

## 1.12.1

### Patch Changes

- @vega-ui/tokens-core@1.12.1

## 1.12.0

### Patch Changes

- Updated dependencies [30e9724]
  - @vega-ui/tokens-core@1.12.0

## 1.11.4

### Patch Changes

- @vega-ui/tokens-core@1.11.4

## 1.11.3

### Patch Changes

- Updated dependencies [0392555]
  - @vega-ui/tokens-core@1.11.3

## 1.11.2

### Patch Changes

- 61a382b: The gray colors have been changed, the surface has been added, and the fields styles have also been changed
- Updated dependencies [61a382b]
  - @vega-ui/tokens-core@1.11.2

## 1.11.1

### Patch Changes

- @vega-ui/tokens-core@1.11.1

## 1.11.0

### Patch Changes

- @vega-ui/tokens-core@1.11.0

## 1.10.1

### Patch Changes

- 458fc95: Made surface color (dark theme) more contrast
  - @vega-ui/tokens-core@1.10.1

## 1.10.0

### Patch Changes

- @vega-ui/tokens-core@1.10.0

## 1.9.0

### Minor Changes

- c90a0c1: Added new packages - tokens and theme

### Patch Changes

- Updated dependencies [c90a0c1]
  - @vega-ui/tokens-core@1.9.0
