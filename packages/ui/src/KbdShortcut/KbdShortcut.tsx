import { FC, Ref } from 'react';
import style from './style.module.css'
import { csx } from '@vega-ui/utils';
import { Text, TextProps } from '../Text';
import { TextSize } from '../Text';

export interface KbdShortcutProps extends TextProps {
  /**
   * Defines the font size of the shortcut and of the keys inside it.
   * Inherits from the typography system’s `TextSize` type.
   */
  size?: TextSize

  /**
   * Ref forwarded to the native `<kbd>` HTML element.
   */
  ref?: Ref<HTMLElement>
}

/** KbdShortcut shows keys pressed together on one plate. Put one Kbd per key inside it. */
export const KbdShortcut: FC<KbdShortcutProps> = ({
  size,
  className,
  children,
  ref,
  ...props
}) => {
  return (
    <Text asChild className={csx(style.kbdShortcut, className)} size={size} ref={ref} {...props}>
      <kbd>
        {children}
      </kbd>
    </Text>
  )
}
