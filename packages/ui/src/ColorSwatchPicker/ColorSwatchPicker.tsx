'use client';

import { HTMLAttributes, Ref, useId, useRef } from 'react';
import { useMergeRefs } from '@vega-ui/hooks';
import { csx } from '@vega-ui/utils';
import { createInput } from '@vega-ui/core';
import { useSnapshot, useWidget, widgetEnvironment } from '../internals/widget';
import { IDLE_COLOR_HANDLE, useColorPickerContext } from '../ColorPicker/contexts';
import { ColorSwatchSize } from '../ColorSwatch';
import { SET_COLOR_VALUE } from '@vega-ui/widgets/color';
import { ColorSwatchEntry, colorSwatchPickerWidget, includesSwatchColor, isSameSwatchColor } from '@vega-ui/widgets/color-swatch-picker';
import { ColorSwatchPickerProvider } from './contexts';
import { getCheckedColors } from './helpers';
import style from './style.module.css';

type Selection<Multiple extends boolean> = Multiple extends true ? string[] : string

export interface ColorSwatchPickerProps<Multiple extends boolean = false> extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue'> {
  /**
   * Picks several colors, as checkboxes, instead of one, as radio buttons.
   * A multiple picker is not bound to an enclosing `ColorPicker`.
   * @default false
   */
  multiple?: Multiple

  /**
   * Controlled picked color, or colors with `multiple`. A color matches a
   * swatch of the same color in any format, like `#F00` and `#ff0000`.
   * Inside a `ColorPicker` the picked color is the color of the picker,
   * and a swatch matches it in the format of the picker, so a swatch the
   * picker rounds to a hex stays checked.
   */
  value?: Selection<Multiple>

  /**
   * Initially picked color, or colors with `multiple`, for uncontrolled
   * usage. The checked state then lives in the native inputs.
   */
  defaultValue?: Selection<Multiple>

  /**
   * Called with the `value` of the picked swatch, or of every checked swatch
   * with `multiple`, when the user picks one.
   */
  onChangeValue?(value: Selection<Multiple>): void

  /**
   * Form field name of the swatches: the picked colors are submitted under it.
   */
  name?: string

  /**
   * Disables every swatch.
   */
  disabled?: boolean

  /**
   * Requires a pick before the form submits, like the `required` of native
   * radio buttons. Not available with `multiple`: native checkboxes have no
   * group requirement, every required checkbox would have to be checked.
   */
  required?: Multiple extends true ? never : boolean

  /**
   * Size of the swatches.
   * @default "md"
   */
  size?: ColorSwatchSize

  /**
   * Ref to the root element.
   */
  ref?: Ref<HTMLDivElement>
}

/**
 * ColorSwatchPicker lets users pick a color from a palette of swatches,
 * the radio group of the WAI-ARIA pattern: every `ColorSwatchPickerItem` is
 * a native radio button, or a checkbox with `multiple`, so the arrows, the
 * form submission and `required` work natively. Name the group with
 * `aria-label` or `aria-labelledby`.
 *
 * Inside a `ColorPicker` it shows and sets the color of the picker. The
 * swatches are round; `--color-swatch-br-ratio` below `1` on the picker makes
 * them rounded squares.
 */
export const ColorSwatchPicker = <Multiple extends boolean = false>({
  multiple,
  value,
  defaultValue,
  onChangeValue,
  name,
  disabled,
  required,
  size = 'md',
  className,
  ref,
  children,
  ...props
}: ColorSwatchPickerProps<Multiple>) => {
  const rootRef = useRef<HTMLDivElement>(null)
  const pickerRoot = useId()
  const context = useColorPickerContext()
  const picker = multiple ? null : context
  const mergedRef = useMergeRefs([rootRef, picker?.handle.rootAt(pickerRoot), ref])
  const pickerHandle = picker?.handle ?? IDLE_COLOR_HANDLE
  const pickerValue = useSnapshot(pickerHandle, (state) => state.value)
  const pickerAlpha = useSnapshot(pickerHandle, (state) => state.options.alpha)
  const pickerColorSpace = useSnapshot(pickerHandle, (state) => state.options.colorSpace)
  const selected = picker ? pickerValue : value
  const format = picker ? { alpha: pickerAlpha, colorSpace: pickerColorSpace } : undefined
  const handle = useWidget(colorSwatchPickerWidget, (items: readonly ColorSwatchEntry[]) => ({ items, value: selected, format }), widgetEnvironment)

  const select = (color: string, input: HTMLInputElement) => {
    if (picker) picker.handle.send(createInput(SET_COLOR_VALUE, { to: color }))
    if (!multiple) {
      onChangeValue?.(color as Selection<Multiple>)
      return
    }

    const current = Array.isArray(value) ? value : getCheckedColors(rootRef.current)
    const others = current.filter((entry) => !isSameSwatchColor(entry, color))

    onChangeValue?.((input.checked ? [...others, color] : others) as Selection<Multiple>)
  }

  return (
    <ColorSwatchPickerProvider
      handle={handle}
      multiple={Boolean(multiple)}
      name={name}
      disabled={disabled}
      required={required}
      size={size}
      isSelected={(color) => (selected === undefined ? undefined : includesSwatchColor(selected, color, format))}
      isDefaultSelected={(color) => includesSwatchColor(defaultValue, color)}
      select={select}
    >
      <div
        role={multiple ? 'group' : 'radiogroup'}
        className={csx(style.picker, className)}
        ref={mergedRef}
        {...props}
      >
        {children}
      </div>
    </ColorSwatchPickerProvider>
  )
}
