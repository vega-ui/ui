'use client';

import { FC } from 'react';
import { csx } from '@vega-ui/utils';
import { SliderTrack, SliderTrackProps } from '../../../Slider';
import style from './style.module.css';

export type ColorSliderTrackProps = SliderTrackProps

/**
 * ColorSliderTrack is the track of a `ColorSlider`, filled with the
 * gradient of its channel over a checkerboard that shows through a
 * translucent color.
 */
export const ColorSliderTrack: FC<ColorSliderTrackProps> = ({ className, ...props }) => (
  <SliderTrack className={csx(style.track, className)} {...props} />
)
