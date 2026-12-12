import { FC, Ref } from 'react';
import style from './style.module.css'
import { csx } from '@vega-ui/utils';
import { Text, TextProps } from '../Text';

export interface KbdShortcutProps extends TextProps {
  /**
   * Ref forwarded to the native `<kbd>` HTML element.
   */
  ref?: Ref<HTMLElement>
}

/** KbdShortcut shows keys pressed together on one plate. Put one Kbd per key inside it. */
export const KbdShortcut: FC<KbdShortcutProps> = ({
  className,
  children,
  ref,
  ...props
}) => {
  return (
    <Text asChild className={csx(style.kbdShortcut, className)} ref={ref} {...props}>
      <kbd>
        {children}
      </kbd>
    </Text>
  )
}
