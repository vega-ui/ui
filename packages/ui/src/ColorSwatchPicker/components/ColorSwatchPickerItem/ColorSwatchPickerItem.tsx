'use client';

import { FC, InputHTMLAttributes, Ref, useLayoutEffect, useRef } from 'react';
import { useMergeRefs } from '@vega-ui/hooks';
import { includesSwatchColor, isSameSwatchColor } from '@vega-ui/widgets/color-swatch-picker';
import { useSnapshot } from '../../../internals/widget';
import { idleColorHandle } from '../../../ColorPicker/contexts';
import { ColorSwatch } from '../../../ColorSwatch';
import { useColorSwatchPickerContext } from '../../contexts';
import style from './style.module.css';

export interface ColorSwatchPickerItemProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'type' | 'checked' | 'defaultChecked' | 'size'> {
  /**
   * The color of the swatch, any CSS color, or `''` for a "no color"
   * swatch drawn struck through. It is also the value submitted with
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
export const ColorSwatchPickerItem: FC<ColorSwatchPickerItemProps> = ({ value, className, disabled, onChange, ref, ...props }) => {
  const picker = useColorSwatchPickerContext()
  const { color } = picker
  const pickedInColor = useSnapshot(color ?? idleColorHandle(), (state) => color !== undefined && isSameSwatchColor(state.value, value, state.options))
  const picked = picker.value === undefined ? undefined : includesSwatchColor(picker.value, value)
  const checked = color ? pickedInColor : picked
  const input = useRef<HTMLInputElement>(null)
  const mergedRef = useMergeRefs([input, ref])

  useLayoutEffect(() => {
    if (input.current && checked !== undefined) input.current.defaultChecked = checked
  }, [checked])

  return (
    <ColorSwatch asChild color={value} size={picker.size} className={style.item}>
      <input
        type={picker.multiple ? 'checkbox' : 'radio'}
        name={picker.name}
        value={value}
        checked={checked}
        defaultChecked={checked === undefined ? includesSwatchColor(picker.defaultValue, value) : undefined}
        disabled={picker.disabled || disabled}
        required={picker.required}
        className={className}
        ref={mergedRef}
        onChange={(event) => {
          onChange?.(event)
          if (!event.defaultPrevented) picker.select(value, event.currentTarget)
        }}
        {...props}
      />
    </ColorSwatch>
  )
}
