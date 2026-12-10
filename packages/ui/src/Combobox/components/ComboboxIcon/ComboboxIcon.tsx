import { FC } from 'react';
import { csx } from '@vega-ui/utils';
import { Icon, IconProps } from '../../../Icon';
import { useTextFieldContext } from '../../../TextField/contexts';
import { sizeMapper } from './helpers';
import style from './style.module.css';

export type ComboboxIconProps = IconProps

/**
 * The icon of a `ComboboxTrigger`, sized by the `TextField` like the icon of a Select. It turns while its `ComboboxTrigger` has `aria-expanded="true"`. Pass the icon as its children, such as a chevron.
 */
export const ComboboxIcon: FC<ComboboxIconProps> = ({ children, className, ...props }) => {
  const { size } = useTextFieldContext()

  return (
    <Icon className={csx(style.icon, className)} size={sizeMapper(size ?? 'md')} {...props}>
      {children}
    </Icon>
  )
}
