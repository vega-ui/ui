import { FC, Ref } from 'react';
import style from './style.module.css'
import { csx } from '@vega-ui/utils';
import { Text, TextProps } from '../Text';
import { TextSize } from '../Text';

export interface KbdProps extends TextProps {
  /**
   * Defines the font size of the key.
   * Inherits from the typography system’s `TextSize` type.
   */
  size?: TextSize

  /**
   * Ref forwarded to the native `<kbd>` HTML element.
   */
  ref?: Ref<HTMLElement>
}

/** Kbd is a UI component that shows a key or a key combination users press. Put the keys of a shortcut in KbdShortcut to show them on one plate, or place several Kbd side by side to show separate keys. */
export const Kbd: FC<KbdProps> = ({
  size,
  className,
  children,
  ref,
  ...props
}) => {
  return (
    <Text asChild className={csx(style.kbd, className)} size={size} ref={ref} {...props}>
      <kbd>
        {children}
      </kbd>
    </Text>
  )
}
