import { ElementType, FC, HTMLAttributes, Ref } from 'react';

import style from './style.module.css'
import { csx } from '@vega-ui/utils';
import { getDefaultTextStyle } from './helpers';
import { HeadingAs } from './types';
import { TextStyle } from '../Text';

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  /**
   * The HTML heading tag to render (e.g., 'h1', 'h2').
   * Defines semantic structure and accessibility level.
   */
  as?: HeadingAs

  /**
   * Text style from the theme, independent of the `as` tag.
   * Defaults by level: `heading` for h1, `heading-sm` for h2, `title-lg` for h3, `title` for h4, `title-sm` for h5 and h6.
   */
  textStyle?: TextStyle


  /**
   * Ref to the native HTML heading element.
   * Useful for DOM access or focus management.
   */
  ref?: Ref<HTMLHeadingElement>
}

/** The Heading component renders a semantic HTML heading (h1–h6) with a text style from the theme, enabling flexible typography while preserving document structure */
export const Heading: FC<HeadingProps> = ({ as = 'h1', className, textStyle, children, ref, ...props }) => {
  const Element: ElementType = as;

  return (
    <Element
      ref={ref}
      className={csx(style.heading, className)}
      data-text-style={textStyle ?? getDefaultTextStyle(as)}
      {...props}>
      {children}
    </Element>
  );
}