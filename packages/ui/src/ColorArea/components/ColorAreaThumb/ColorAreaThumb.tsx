'use client';

import { FC, HTMLAttributes, Ref } from 'react';
import { csx } from '@vega-ui/utils';
import style from './style.module.css';

export interface ColorAreaThumbProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Ref to the thumb element.
   */
  ref?: Ref<HTMLDivElement>
}

/**
 * ColorAreaThumb is the visual handle of a `ColorArea`, drawn at the point
 * of the color and filled with it. It is hidden from assistive technologies
 * and lets the pointer through to the area.
 */
export const ColorAreaThumb: FC<ColorAreaThumbProps> = ({ className, ...props }) => (
  <div className={csx(style.thumb, className)} aria-hidden {...props} />
)
