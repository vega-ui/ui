import { FC, HTMLAttributes, Ref } from 'react';

import { csx } from '@vega-ui/utils';
import style from './style.module.css'
import { Slot } from '../Slot';
import { TextStyle } from './types';

export interface TextProps extends HTMLAttributes<HTMLSpanElement> {
  /**
   * Text style from the theme: font size, line height, weight and letter spacing. Without it, the text inherits them from its parent.
   */
  textStyle?: TextStyle

  /**
   * If true, renders the text as a child component using `Slot`.
   * Useful for compatibility with native elements or other components.
   */
  asChild?: boolean


  /**
   * Ref to the underlying `<span>` or slotted element.
   * Useful for measuring, focusing, or DOM manipulation.
   */
  ref?: Ref<HTMLSpanElement>
}

/** Text is a UI component used to display readable content, such as labels, descriptions, or body text, with customizable styling */
export const Text: FC<TextProps> = ({
  asChild,
  className,
  textStyle,
  children,
  ref,
  ...props
}) => {
  const Element = asChild ? Slot : 'span';

  return (
    <Element className={csx(style.text, className)} data-text-style={textStyle} {...props} ref={ref}>
      {children}
    </Element>
  );
}