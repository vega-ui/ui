# Heading Styling

## Overview

`Heading` takes a theme text style: by default the one for its level, or the one in `textStyle`. See [Text styles](../../styling/typography.md#text-styles).

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--heading-font-family` | `title-*`, `heading-*` and `display` styles | heading font family |
| `--text-color` | inherited from the theme class | default heading color |
| `--text-<style>-font-size`, `--text-<style>-line-height`, `--text-<style>-font-weight`, `--text-<style>-letter-spacing` | `[data-text-style]` | values of each text style |

## Part-Level Variables

### Root

The root consumes:

- the tokens of its style
- the inherited `color`: `.light` and `.dark` set it to `--text-color`

## State And Variant Interaction

- the default style follows the level: `heading` for `h1`, `heading-sm` for `h2`, `title-lg` for `h3`, `title` for `h4`, `title-sm` for `h5` and `h6`
- `textStyle` replaces it; the semantic level stays with `as`
- `font-weight` on the heading overrides the weight of its style

## Examples

### Font weight

A `fontWeight` style overrides the weight of the heading style for one heading while the size and line height stay those of the style.

<!-- example: heading/emphasized-section-title.tsx -->
```tsx
import { Heading } from '@vega-ui/react';

export default function EmphasizedSectionTitle() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
      <Heading as='h3' textStyle='heading-sm' style={{ fontWeight: 400 }}>Access control</Heading>
      <Heading as='h3' textStyle='heading-sm' style={{ fontWeight: 500 }}>Access control</Heading>
      <Heading as='h3' textStyle='heading-sm' style={{ fontWeight: 700 }}>Access control</Heading>
      <Heading as='h3' textStyle='heading-sm' style={{ fontWeight: 900 }}>Access control</Heading>
    </div>
  );
}
```
<!-- /example -->

## Do Not Override

- using arbitrary font sizes outside the text styles
- relying on color alone to communicate heading hierarchy
