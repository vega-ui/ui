'use client';

import { FC } from 'react';
import { csx } from '@vega-ui/utils';
import { SliderThumbIndicator, SliderThumbIndicatorProps } from '../../../Slider';
import style from './style.module.css';

export type ColorSliderThumbProps = SliderThumbIndicatorProps

/**
 * ColorSliderThumb is the visual handle of a `ColorSlider`, filled with the
 * current color. Put it in a `SliderThumb` next to the `SliderThumbInput`.
 */
export const ColorSliderThumb: FC<ColorSliderThumbProps> = ({ className, ...props }) => (
  <SliderThumbIndicator className={csx(style.thumb, className)} {...props} />
)
