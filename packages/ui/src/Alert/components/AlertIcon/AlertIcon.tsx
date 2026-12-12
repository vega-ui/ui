import { FC } from 'react';
import { csx } from '@vega-ui/utils';
import { Icon, IconProps } from '../../../Icon';
import style from './style.module.css'

export type AlertIconProps = IconProps

/**
 * AlertIcon places the icon of an Alert: it takes its size from the text of the alert, sits in the middle of the first line and does not shrink next to long text. Pass the icon as its children, such as an info, warning or check icon.
 */
export const AlertIcon: FC<AlertIconProps> = ({ className, ...props }) => {
  return <Icon className={csx(style.icon, className)} {...props} />
}
