'use client';

import { FC, HTMLAttributes, MouseEvent, Ref, useId, useMemo } from 'react';
import { createInput } from '@vega-ui/core';
import { useMergeRefs } from '@vega-ui/hooks';
import { csx } from '@vega-ui/utils';
import { useOutput, useSnapshot, useWidget, widgetEnvironment } from '../internals/widget';
import { ColorPickerHandleOptions, useColorPickerHandle } from '../ColorPicker/hooks';
import { colorChannelValueOf, colorWidget, SET_COLOR_CHANNELS } from '@vega-ui/widgets/color';
import { colorAreaWidget } from '@vega-ui/widgets/color-area';
import { ColorAreaProvider } from './contexts';
import style from './style.module.css';

export interface ColorAreaProps extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue'>, ColorPickerHandleOptions {
  /**
   * Disables both inputs of the area.
   */
  disabled?: boolean

  /**
   * Ref to the area element.
   */
  ref?: Ref<HTMLDivElement>
}

/**
 * ColorArea changes the saturation, across, and the brightness, upwards, of
 * a color in a square of its hue. A press or a drag moves the color to the
 * point. Compose it with a `ColorAreaThumb` and two `ColorAreaInput`s, the
 * native range inputs that take the focus and the keys: the arrows,
 * Page Up and Page Down, Home and End.
 *
 * Inside a `ColorPicker` it changes the color of the picker; on its own it
 * holds a color, with the `value`, `defaultValue` and `onChangeValue` of a
 * `ColorPicker`.
 */
export const ColorArea: FC<ColorAreaProps> = ({
  value,
  defaultValue,
  onChangeValue,
  alpha,
  colorSpace,
  disabled,
  className,
  style: cssStyle,
  onMouseDown: _onMouseDown,
  ref,
  children,
  ...props
}) => {
  const color = useColorPickerHandle({ value, defaultValue, onChangeValue, alpha, colorSpace })
  const saturation = useSnapshot(color, (state) => colorChannelValueOf(state, 'saturation'))
  const brightness = useSnapshot(color, (state) => colorChannelValueOf(state, 'brightness'))
  const colorAttrs = useOutput(color, colorWidget.output.area)

  const change = ([nextSaturation, nextBrightness]: readonly [number, number]) => {
    color.send(createInput(SET_COLOR_CHANNELS, { to: { saturation: nextSaturation, brightness: nextBrightness } }))
  }

  const point = useMemo(() => [saturation, brightness] as const, [saturation, brightness])
  const handle = useWidget(colorAreaWidget, { value: point, onChangeValue: change }, widgetEnvironment)
  const attrs = useOutput(handle, colorAreaWidget.output.root)
  const mergedRef = useMergeRefs([handle.root, color.rootAt(useId()), ref])

  const onMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    _onMouseDown?.(event)
    event.preventDefault()
  }

  return (
    <ColorAreaProvider handle={handle} disabled={disabled}>
      <div
        className={csx(style.area, className)}
        data-color-area
        ref={mergedRef}
        onMouseDown={onMouseDown}
        {...handle.listen(attrs, { style: { ...colorAttrs.style, ...cssStyle }, ...props })}
      >
        {children}
      </div>
    </ColorAreaProvider>
  )
}
