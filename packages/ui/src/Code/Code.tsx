import { FC, Ref } from 'react';
import style from './style.module.css'
import { csx } from '@vega-ui/utils';
import { Text, TextProps } from '../Text';

export interface CodeProps extends TextProps {
  /**
   * Ref forwarded to the native `<code>` HTML element.
   * Enables direct access for focus, measurement, or custom logic.
   */
  ref?: Ref<HTMLElement>
}

/** Code is a UI component used to display snippets of code in a readable, monospaced font. */
export const Code: FC<CodeProps> = ({
  className,
  children,
  ref,
  ...props
}) => {
  return (
    <Text asChild className={csx(style.code, className)} ref={ref} {...props}>
      <code>
        {children}
      </code>
    </Text>
  )
}