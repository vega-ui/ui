'use client';

import { FC, useId } from 'react';
import { useMergeRefs } from '@vega-ui/hooks';
import { createInput } from '@vega-ui/core';
import { csx } from '@vega-ui/utils';
import { useOutput, useSnapshot } from '../internals/widget';
import { Slider, SliderProps } from '../Slider';
import { ColorPickerHandleOptions, useColorPickerHandle } from '../ColorPicker/hooks';
import { COLOR_CHANNEL_RANGES, ColorChannel, colorChannelValueOf, colorWidget, SET_COLOR_CHANNELS } from '@vega-ui/widgets/color';
import style from './style.module.css';

export interface ColorSliderProps extends Omit<SliderProps, 'value' | 'defaultValue' | 'onChangeValue' | 'min' | 'max' | 'step' | 'minStepsBetweenThumbs' | 'variant'>, ColorPickerHandleOptions {
  /**
   * The channel the slider changes: `hue` in degrees, `saturation`,
   * `brightness` and `alpha` in percent, `red`, `green` and `blue` from `0`
   * to `255`. The native input reports the channel in these units.
   */
  channel: ColorChannel
}

/**
 * ColorSlider changes one channel of a color, along a track filled with the
 * gradient of that channel. It is a `Slider`, composed of the same parts:
 * `ColorSliderTrack` and a `SliderThumb` with a `SliderThumbInput` and a
 * `ColorSliderThumb`. Name the input with `aria-label`, e.g. "Hue".
 *
 * Inside a `ColorPicker` it changes the color of the picker; on its own it
 * holds a color, with the `value`, `defaultValue` and `onChangeValue` of a
 * `ColorPicker`.
 */
export const ColorSlider: FC<ColorSliderProps> = ({
  channel,
  value,
  defaultValue,
  onChangeValue,
  alpha,
  colorSpace,
  className,
  style: cssStyle,
  ref,
  ...props
}) => {
  const handle = useColorPickerHandle({ value, defaultValue, onChangeValue, alpha, colorSpace })
  const current = useSnapshot(handle, (state) => colorChannelValueOf(state, channel))
  const attrs = useOutput(handle, colorWidget.output.slider, channel)
  const mergedRef = useMergeRefs([handle.rootAt(useId()), ref])
  const { min, max, step } = COLOR_CHANNEL_RANGES[channel]

  const change = (next: number) => {
    handle.send(createInput(SET_COLOR_CHANNELS, { to: { [channel]: next } }))
  }

  return (
    <Slider
      className={csx(style.slider, className)}
      data-channel={channel}
      min={min}
      max={max}
      step={step}
      value={current}
      onChangeValue={change}
      style={{ ...attrs.style, ...cssStyle }}
      ref={mergedRef}
      {...props}
    />
  )
}
