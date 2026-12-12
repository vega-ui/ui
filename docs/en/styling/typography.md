# Typography

Fonts, text styles, headings and the text of controls: how the theme sets text once and everything inside inherits it.

Text in VegaUI inherits like plain HTML. The theme class sets the color, the font and the `body` text style on its element, and everything inside takes them over. `Text` and `Heading` are thin wrappers: they render the element and pick a theme text style through `textStyle`, nothing else. Controls take their text from their own tokens by `size`.

| Layer | Where it lives | What it sets |
| --- | --- | --- |
| Page text | `.light`, `.dark` | `color`, `font-family`, the `body` size and line height |
| Text styles | `[data-text-style]` | size, line height, weight and letter spacing of a role |
| Control text | `--control-<size>-*` | size and line height of controls of one `size` |

## Inheritance

`Text` without `textStyle` keeps the color, font, size, line height and weight of its parent, like a `<span>`. A nested `Text` never jumps to another size, and color or weight set on a wrapper reaches every `Text` inside. `Code`, `Kbd` and `KbdShortcut` follow the same rule: without `textStyle` they match the text around them.

The browser does not let a `<button>` inherit the font. A `Text` inside a raw `<button>` takes the browser font of the button unless the button sets `font: inherit`.

## Fonts

The library does not load fonts. Three tokens choose them:

| Variable | Default | Used by |
| --- | --- | --- |
| `--font-family` | `Montserrat, Arial, sans-serif` | page text, controls, `body-*`, `label-*` and `caption` |
| `--heading-font-family` | `var(--font-family)` | `title-*`, `heading-*` and `display` |
| `--code-font-family` | `Consolas, "Liberation Mono", Menlo, Courier, Arial, monospace` | `Code` |

Load the font in the app, then set the stack:

```css
:root {
  --font-family: Inter, system-ui, sans-serif;
  --heading-font-family: "Instrument Serif", Georgia, serif;
}
```

## Text Styles

The theme defines the text styles of VegaUI. Each style is a set of four tokens: `--text-<style>-font-size`, `--text-<style>-line-height`, `--text-<style>-font-weight` and `--text-<style>-letter-spacing`. Sizes and line heights are in `rem`, so they follow the browser font size; letter spacing is in `em`.

| Style | Size / line height | Weight | Letter spacing | Use |
| --- | --- | --- | --- | --- |
| `caption` | 12 / 16px | 400 | 0.01em | metadata, timestamps, counters |
| `body-sm` | 14 / 22px | 400 | 0 | secondary text, descriptions |
| `body` | 16 / 26px | 400 | 0 | main text; the page default |
| `body-lg` | 18 / 28px | 400 | 0 | lead paragraphs |
| `label-sm` | 12 / 16px | 500 | 0.01em | small labels, chips |
| `label` | 14 / 20px | 500 | 0 | labels in rows, menu items |
| `label-lg` | 16 / 24px | 500 | 0 | field labels |
| `title-sm` | 16 / 22px | 600 | -0.01em | group and row titles |
| `title` | 18 / 24px | 600 | -0.01em | card and dialog titles |
| `title-lg` | 20 / 26px | 600 | -0.01em | section titles |
| `heading-sm` | 24 / 30px | 600 | -0.02em | page sections |
| `heading` | 28 / 34px | 600 | -0.02em | page titles |
| `heading-lg` | 32 / 38px | 600 | -0.02em | larger page titles, by choice |
| `display` | 40–64px / 1.1 | 700 | -0.03em | promo blocks, empty states |

`Text` and `Heading` take a style through `textStyle`, and any element takes it through the `data-text-style` attribute:

```tsx
<Text textStyle='body-sm'>Updated 2 hours ago</Text>
<p data-text-style='body-lg'>Invite people to the workspace.</p>
```

The rules have zero specificity, so a class on the element wins. `title-*`, `heading-*` and `display` use `--heading-font-family`. The theme class sets the `body` style on its element, and text without a style inherits from its parent.

To change a style, override its tokens in your theme class. To add one, add its rule and extend the `TextStyles` interface so `textStyle` accepts it:

```css
.brand-sunrise :where([data-text-style='overline']) {
  font-size: var(--font-size-1);
  line-height: 1rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
```

```ts
declare module '@vega-ui/react' {
  interface TextStyles {
    overline: true
  }
}
```

## Headings

`Heading` takes the style of its level unless `textStyle` says otherwise: `heading` for `h1`, `heading-sm` for `h2`, `title-lg` for `h3`, `title` for `h4`, `title-sm` for `h5` and `h6`. Choose `as` from the document outline and `textStyle` from the layout; one does not imply the other.

```tsx
<Heading as='h1'>Billing</Heading>
<Heading as='h2' textStyle='title'>Payment method</Heading>
```

## Control Text

Controls take their height and text from their own tokens, one set per `size`, not from the text styles: `--control-<size>-height`, `--control-<size>-font-size` and `--control-<size>-line-height` for `sm`, `md` and `lg`. `Button`, the fields, `Option`, `MenuItem`, `Tree`, `Tabs`, `SegmentedControl`, `Pagination`, `PinField`, `WheelPicker` and the calendar grid use them; each component sets its own weight.

| Size | Height | Font size / line height |
| --- | --- | --- |
| `sm` | 32px | 14 / 20px |
| `md` | 38px | 16 / 24px |
| `lg` | 44px | 18 / 26px |

The heights come from the spacing tokens, so the density setting scales them too. Override the tokens in your theme class to change every control of a size at once, without touching body text and labels:

```css
.brand-sunrise {
  --control-md-height: 2.5rem;
  --control-md-font-size: 0.9375rem;
  --control-md-line-height: 1.375rem;
}
```

## Theme Editor

The theme editor on the documentation site tunes the fonts, the scale, the heading weight and each text style and control size on real components, and exports the CSS for your theme class together with the color, radius and density.

## Guidance

- Use `textStyle` for text that has a role; leave it out for text that should match its surroundings.
- Change a style through its tokens in your theme class rather than through classes on every element.
- Keep control text on the control tokens; do not give controls a `textStyle`.
- Add a style through `data-text-style` and the `TextStyles` interface instead of a one-off font size.
