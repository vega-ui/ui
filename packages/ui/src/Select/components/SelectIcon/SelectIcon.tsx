import { FC } from 'react';
import style from './style.module.css';
import { Icon, IconProps } from '../../../Icon';
import { csx } from '@vega-ui/utils';

export type SelectIconProps = IconProps

/**
 * The icon of the Select trigger, sized by the Select. It turns while its `SelectCombobox` has `aria-expanded="true"`. Pass the icon as its children, such as a chevron.
 */
export const SelectIcon: FC<SelectIconProps> = ({ children, className, ...props }) => {
  return (
    <Icon
      className={csx(style.icon, className)}
      {...props}
    >
      {children}
    </Icon>
  )
}