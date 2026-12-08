'use client';

import { FC, InputHTMLAttributes, Ref } from 'react';
import { useMergeRefs } from '@vega-ui/hooks';
import { csx } from '@vega-ui/utils';
import { useOutput } from '../../../internals/widget';
import { useColorAreaContext } from '../../contexts';
import { AREA_X, AREA_Y, colorAreaWidget } from '@vega-ui/widgets/color-area';
import style from './style.module.css';

export interface ColorAreaInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'min' | 'max' | 'step' | 'value' | 'defaultValue'> {
  /**
   * The axis the input changes: `x` the saturation, `y` the brightness.
   */
  axis: 'x' | 'y'

  /**
   * Ref to the native `<input type="range">` element.
   */
  ref?: Ref<HTMLInputElement>
}

/**
 * ColorAreaInput is a visually hidden native range input of a `ColorArea`,
 * one per axis: it takes the focus and the keys and tells assistive
 * technologies the value. Name it with `aria-label`, e.g. "Saturation".
 */
export const ColorAreaInput: FC<ColorAreaInputProps> = ({ axis, className, disabled, ref, ...props }) => {
  const area = useColorAreaContext()
  const { handle } = area
  const part = axis === 'x' ? AREA_X : AREA_Y
  const attrs = useOutput(handle, colorAreaWidget.output[part])
  const mergedRef = useMergeRefs([handle.rootAt(part), ref])

  return (
    <input
      className={csx(style.input, className)}
      type='range'
      disabled={area.disabled || disabled}
      ref={mergedRef}
      {...handle.listen(attrs, props)}
    />
  )
}
