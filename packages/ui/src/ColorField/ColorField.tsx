'use client';

import { FC } from 'react';
import { createInput } from '@vega-ui/core';
import { useSnapshot, useWidget, widgetEnvironment } from '../internals/widget';
import { TextField, TextFieldProps } from '../TextField';
import { ColorPickerProvider } from '../ColorPicker/contexts';
import { colorWidget } from '@vega-ui/widgets/color';
import { COMMIT_PREVIEWED_COLOR, colorFieldValueOf, colorFieldWidget, PREVIEW_COLOR } from '@vega-ui/widgets/color-field';
import { ColorFieldProvider } from './contexts';

export interface ColorFieldProps extends Omit<TextFieldProps, 'defaultValue'> {
  /**
   * Controlled color as a lowercase hex: `#rrggbb`, like the value of a
   * native `<input type="color">`, or `#rrggbbaa` with `alpha`, where a
   * native input gives `color(srgb r g b / a)`, so the value equals the
   * typed text and what the form submits. It is `''` while the typed text is not a whole color. Any CSS color is read, like
   * `red` or `oklch()`; a text that is not a color is taken as `''`, like a native input
   * sanitizes its value, without calling `onChangeValue`.
   */
  value?: string

  /**
   * Initial color for uncontrolled usage, any CSS color; a text that is
   * not a color is taken as `''`.
   * @default ""
   */
  defaultValue?: string

  /**
   * Called with the color, or `''`, when the typed or picked color changes.
   */
  onChangeValue?(value: string): void

  /**
   * Takes eight digits, the last two the alpha, like the `alpha` attribute
   * of a native color input. Six digits are then opaque.
   * @default false
   */
  alpha?: boolean

  /**
   * Disables the input and the trigger.
   */
  disabled?: boolean

  /**
   * Makes the input read-only: the color can be selected and copied but
   * not changed, neither typed nor picked.
   */
  readOnly?: boolean
}

/**
 * ColorField is a text field for a hex color, the counterpart of a native
 * `<input type="color">` that can also be typed: `ColorFieldInput` prefixes
 * `#`, keeps only hex digits and expands a short `#f80` when the focus
 * leaves. A text that is not a whole color is invalid as a format mismatch.
 *
 * It is also a `ColorPicker` for the parts inside it: a `ColorSwatch` shows
 * the color, and a `ColorArea`, `ColorSlider` or `ColorSwatchPicker` in a
 * popover behind a `ColorFieldTrigger` picks it.
 */
export const ColorField: FC<ColorFieldProps> = ({
  value,
  defaultValue = '',
  onChangeValue,
  alpha = false,
  disabled,
  readOnly,
  children,
  ...props
}) => {
  const handle = useWidget(colorFieldWidget, { alpha, value, defaultValue, onChangeValue }, widgetEnvironment)
  const current = useSnapshot(handle, colorFieldValueOf)

  const pick = (picked: string) => {
    handle.send(createInput(PREVIEW_COLOR, { to: picked }))
  }

  const commit = () => {
    handle.send(createInput(COMMIT_PREVIEWED_COLOR))
  }

  const color = useWidget(colorWidget, { alpha, colorSpace: 'limited-srgb', value: current, onChangeValue: pick, onCommitValue: commit }, widgetEnvironment)

  return (
    <ColorFieldProvider handle={handle} disabled={disabled} readOnly={readOnly}>
      <ColorPickerProvider handle={color}>
        <TextField {...props}>
          {children}
        </TextField>
      </ColorPickerProvider>
    </ColorFieldProvider>
  )
}
