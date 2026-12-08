'use client';

import { FC } from 'react';
import { Button, ButtonProps, ButtonShape } from '../../../Button';
import { useColorFieldContext } from '../../contexts';
import { useTextFieldContext } from '../../../TextField/contexts';
import { csx } from '@vega-ui/utils';
import style from './style.module.css';

export type ColorFieldTriggerProps = ButtonProps

/**
 * ColorFieldTrigger is the button of a `ColorField` that opens its picker,
 * usually as the `PopoverTrigger` of a popover with color parts. Put a
 * `ColorSwatch` or an icon in it and name it with `aria-label`.
 */
export const ColorFieldTrigger: FC<ColorFieldTriggerProps & ButtonShape> = ({
  children,
  className,
  type = 'button',
  'aria-haspopup': ariaHasPopup = 'dialog',
  ...props
}) => {
  const { size } = useTextFieldContext()
  const { disabled } = useColorFieldContext()

  return (
    <Button
      type={type}
      size={size}
      variant='secondary'
      appearance='transparent'
      disabled={disabled}
      aria-haspopup={ariaHasPopup}
      className={csx(style.button, className)}
      {...props}
    >
      {children}
    </Button>
  )
}
