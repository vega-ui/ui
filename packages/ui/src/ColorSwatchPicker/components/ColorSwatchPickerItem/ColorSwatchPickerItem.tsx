'use client';

import { FC, InputHTMLAttributes, Ref } from 'react';
import { ColorSwatch } from '../../../ColorSwatch';
import { useColorSwatchPickerContext } from '../../contexts';
import style from './style.module.css';

export interface ColorSwatchPickerItemProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'type' | 'checked' | 'defaultChecked' | 'size'> {
  /**
   * The color of the swatch, a hex or `color()` text, or `''` for a "no
   * color" swatch drawn struck through. It is also the value submitted with
   * the form and reported by `onChangeValue`.
   */
  value: string

  /**
   * Ref to the native `<input>` element.
   */
  ref?: Ref<HTMLInputElement>
}

/**
 * ColorSwatchPickerItem is one swatch of a `ColorSwatchPicker`: a native
 * radio button, or a checkbox in a multiple picker, drawn in its color with a
 * ring when picked. Give it an `aria-label` with the name of the color.
 */
export const ColorSwatchPickerItem: FC<ColorSwatchPickerItemProps> = ({ value, className, disabled, onChange, ...props }) => {
  const picker = useColorSwatchPickerContext()
  const checked = picker.isSelected(value)

  return (
    <ColorSwatch asChild color={value} size={picker.size} className={style.item}>
      <input
        type={picker.multiple ? 'checkbox' : 'radio'}
        name={picker.name}
        value={value}
        checked={checked}
        defaultChecked={checked === undefined ? picker.isDefaultSelected(value) : undefined}
        disabled={picker.disabled || disabled}
        required={picker.required}
        className={className}
        onChange={(event) => {
          onChange?.(event)
          if (!event.defaultPrevented) picker.select(value, event.currentTarget)
        }}
        {...props}
      />
    </ColorSwatch>
  )
}
