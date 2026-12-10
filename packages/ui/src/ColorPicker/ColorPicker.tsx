'use client';

import { FC, PropsWithChildren } from 'react';
import { ColorPickerProvider } from './contexts';
import { useWidget, widgetEnvironment } from '../internals/widget';
import { ColorInputSpace, colorWidget } from '@vega-ui/widgets/color';

export interface ColorPickerProps {
  /**
   * Controlled color: a lowercase `#rrggbb`, like a native
   * `<input type="color">`; `#rrggbbaa` with `alpha`, where a native input
   * gives `color(srgb r g b / a)`, kept as hex so a `ColorField` value equals
   * its text; or `color(display-p3 r g b)` with `colorSpace="display-p3"`;
   * `''` for no color. Any CSS color is read, like `red` or `oklch()`; a text that is not
   * a color is black.
   */
  value?: string

  /**
   * Initial color for uncontrolled usage, in any format of `value`.
   * @default "#000000"
   */
  defaultValue?: string

  /**
   * Called with the color in the format of `value` when a part changes it.
   */
  onChangeValue?(value: string): void

  /**
   * Whether the color has an alpha channel, like the `alpha` attribute of a
   * native color input: the value carries it, and `ColorSlider
   * channel="alpha"` changes it. Without it every color is opaque.
   * @default false
   */
  alpha?: boolean

  /**
   * Color space of the value and of the channels, like the `colorspace`
   * attribute of a native color input: `'limited-srgb'` gives hex values,
   * `'display-p3'` gives `color(display-p3 …)` values with the wider gamut.
   * @default "limited-srgb"
   */
  colorSpace?: ColorInputSpace
}

/**
 * ColorPicker holds one color for the color parts inside it: `ColorArea`,
 * `ColorSlider`, `ColorSwatchPicker` and `ColorSwatch`
 * change and show the same color.
 * It renders no element of its own, so compose the layout with your own
 * markup around the parts.
 *
 * It keeps the hue and saturation a gray or black loses, so a slider moved
 * to black and back returns to the same color.
 */
export const ColorPicker: FC<PropsWithChildren<ColorPickerProps>> = ({
  value,
  defaultValue = '#000000',
  onChangeValue,
  alpha = false,
  colorSpace = 'limited-srgb',
  children,
}) => {
  const handle = useWidget(colorWidget, { alpha, colorSpace, value, defaultValue, onChangeValue, onCommitValue: undefined }, widgetEnvironment)

  return <ColorPickerProvider handle={handle}>{children}</ColorPickerProvider>
}
