import { FC, HTMLAttributes, Ref } from 'react';

import style from './style.module.css'
import { csx } from '@vega-ui/utils';

export interface SeparatorProps extends Omit<HTMLAttributes<HTMLHRElement>, 'children'> {
  /**
   * Defines the orientation of the separator.
   *
   * - 'horizontal': Divider between blocks (default)
   * - 'vertical': Divider between inline elements or columns
   */
  orientation?: 'horizontal' | 'vertical'

  /**
   * Ref forwarded to the native <hr> element.
   */
  ref?: Ref<HTMLHRElement>
}

/** A Separator is a UI component used to visually divide content into distinct sections, often represented as a line or space to enhance clarity and organization in layouts */
export const Separator: FC<SeparatorProps> = ({ orientation = 'horizontal', className, ...props }) => {
  const ariaOrientation = orientation === 'vertical' ? 'vertical' : undefined

  return (
    <hr
      aria-orientation={ariaOrientation}
      data-orientation={orientation}
      {...props}
      className={csx(style.separator, className)}
    />
  );
}
