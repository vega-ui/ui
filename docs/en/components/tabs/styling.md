# Tabs Styling

## Overview

`TabsList` puts a filled pill behind the selected tab, with no track behind the list. The selected tab is a CSS anchor (`anchor-name: --tabs-selected`), and the pill is a `::after` pseudo-element of `TabsList` that follows it with CSS anchor positioning — no JS measurement. In Chromium and Safari the pill slides between tabs; Firefox moves it without the animation. The other tabs have a secondary label color and only darken their text on hover, so the tabs read as sections of a page rather than the options of a `SegmentedControl`.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--tabs-indicator-color` | `Tabs` | Color of the pill behind the selected tab; `variant` sets it. |
| `--tabs-selected-color` | `Tabs` | Text color of the selected tab; `variant` sets it to contrast with the pill. |
| `--tabs-tab-size` | `Tabs`, `TabsTab` | Height of a tab; `size` sets it on the root. The pill and the tabs are rounded by this height times `--br-ratio`. |
| `--tabs-tab-padding-inline` | `Tabs` | Inline padding of a tab; `size` sets it on the root. |
| `--tabs-tab-font-size`, `--tabs-tab-line-height` | `Tabs` | Type of a tab; `size` sets them on the root. |
| `--focus-color` | `TabsTab`, `TabsPanel` | Focus outline color. |
| `--duration-spring` | `TabsList`, `TabsTab` | Duration of the pill movement and of the tab color change; both use `--ease-smooth`. |

## Part-Level Variables

- `Tabs`: the size of the tabs by `data-size`, and the pill and selected text colors by `data-variant`; lays the list and the panels out in a row when `data-orientation="vertical"`, otherwise it is a plain block.
- `TabsList`: flex row (or column when vertical) with a `--spacing-4` gap between the tabs, the pill and the spacing before the panels. The spacing is a margin on the list.
- `TabsTab`: height, font size and inline padding from the custom properties it inherits from the root, the same as a `SegmentedControl` item, or by its own `data-size` when it has `size`; secondary label color, primary on hover, the selected color while selected, dimmed while disabled. Vertical tabs align their text to the start.
- `TabsPanel`: only the focus outline. It sets no `display`, padding or margin. A hidden panel keeps its box for find in page, `hidden="until-found"`, but takes no room: it is out of the flow, with no size, margin, padding or border, also when your class sets them, so a padded panel, a flex or grid `gap` between the panels and `flex: 1` count only the shown one.

## State And Variant Interaction

- `[aria-selected="true"]` marks the selected tab; the selected panel is the one without `hidden`, `:not([hidden])`.
- `size` sets `data-size` on the root: `sm`, `md` or `lg`. The list and the tabs inherit the size through custom properties; `size` on a tab sets `data-size` on it and overrides them.
- `variant` sets `data-variant` on the root: `secondary` (the default) draws a gray `--fills-secondary` pill under the primary text color, `primary` a pill in the primary color under inverse text.
- `orientation` sets `aria-orientation` on the list and `data-orientation` on the root: a vertical list stacks the tabs, and the pill takes the width of the selected one.
- `:disabled` on a tab keeps its colors, dims it with `opacity: var(--disabled-opacity)` and does not react to hover.
- `prefers-reduced-motion: reduce` moves the pill to the selected tab without the slide.

## Examples

<!-- example: tabs/examples.css -->
```css
.compactTabs [role='tab'] {
  --tabs-tab-size: 28px;
}
```
<!-- /example -->

<!-- example: tabs/styling-examples.css -->
```css
.successTabs [role='tablist'] {
  --tabs-indicator-color: var(--color-green-500);
  --tabs-selected-color: var(--text-color-inverse);
}
```
<!-- /example -->

## Do Not Override

- Do not hide panels with `display: none` through a `[hidden]` selector: find in page needs `hidden="until-found"`, and `[hidden]` also matches it.
- Do not hard-code the pill geometry: its position and size come from the selected tab's anchor.
- Do not remove the focus outline of the tabs or of the shown panel.
