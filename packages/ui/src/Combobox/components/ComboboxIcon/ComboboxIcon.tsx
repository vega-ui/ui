import { FC } from 'react';
import { csx } from '@vega-ui/utils';
import { Icon, IconProps } from '../../../Icon';
import style from './style.module.css';

export type ComboboxIconProps = IconProps

/**
 * The icon of a `ComboboxTrigger`, sized by the `TextField` like the icon of a Select. It turns while its `ComboboxTrigger` has `aria-expanded="true"`. Pass the icon as its children, such as a chevron.
 */
export const ComboboxIcon: FC<ComboboxIconProps> = ({ children, className, ...props }) => {
  return (
    <Icon className={csx(style.icon, className)} {...props}>
      {children}
    </Icon>
  )
}
