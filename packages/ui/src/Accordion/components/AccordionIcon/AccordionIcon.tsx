import { FC } from 'react';
import { csx } from '@vega-ui/utils';
import { Icon, IconProps } from '../../../Icon';
import style from './style.module.css';

export type AccordionIconProps = IconProps

/**
 * AccordionIcon is the indicator of an AccordionItem: it turns while its `AccordionTrigger` has `aria-expanded="true"` and takes its size from the item. Pass the icon as its children, such as a chevron.
 */
export const AccordionIcon: FC<AccordionIconProps> = ({ className, children, ...props }) => {
  return (
    <Icon aria-hidden={true} className={csx(style.icon, className)} {...props}>
      {children}
    </Icon>
  )
}