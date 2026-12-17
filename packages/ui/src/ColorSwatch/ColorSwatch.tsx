'use client';

import { CSSProperties, FC, HTMLAttributes, Ref } from 'react';
import { csx } from '@vega-ui/utils';
import { useSnapshot } from '../internals/widget';
import { idleColorHandle, useColorPickerContext } from '../ColorPicker/contexts';
import { colorValueOf } from '@vega-ui/widgets/color';
import { ColorSwatchSize } from './types';
import { Slot } from '../Slot';
import style from './style.module.css';

export interface ColorSwatchProps extends HTMLAttributes<HTMLElement> {
  /**
   * The color to show, any CSS color, or `''` for no color, drawn struck
   * through. Defaults to the color of the enclosing `ColorPicker` or
   * `ColorField`, no color while their value is `''`, otherwise black.
   */
  color?: string

  /**
   * Size of the swatch. Without it, the swatch takes the inherited
   * `--color-swatch-size` of a `ColorSwatchPicker`, and the `md` size otherwise.
   */
  size?: ColorSwatchSize

  /**
   * Ref to the swatch element (`<span>`, or the child element with `asChild`).
   */
  ref?: Ref<HTMLElement>

  /**
   * Draws the swatch on its only child instead of a `<span>`, such as a
   * link, a button or a native radio button.
   */
  asChild?: boolean
}

/**
 * ColorSwatch shows a color in a circle, over a checkerboard that shows
 * through a translucent color. Set `--color-swatch-br-ratio` below `1` for
 * a rounded square. It is decorative: give it `role="img"` and an
 * `aria-label` when the color carries meaning of its own.
 */
export const ColorSwatch: FC<ColorSwatchProps> = ({ color, size, asChild, children, className, style: cssStyle, ...props }) => {
  const picker = useColorPickerContext()
  const followed = color === undefined ? picker?.handle : undefined
  const current = useSnapshot(followed ?? idleColorHandle(), (state) => (state.value === '' ? '' : colorValueOf(state)))
  const shown = color ?? current
  const Element = asChild ? Slot : 'span'

  return (
    <Element
      className={csx(style.swatch, className)}
      data-size={size}
      data-empty={shown === '' || undefined}
      style={{ '--color-swatch-color': shown, ...cssStyle } as CSSProperties}
      {...props}
    >
      {children}
    </Element>
  )
}
