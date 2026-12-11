import { FC, HTMLAttributes } from 'react';
import style from './style.module.css'
import { csx } from '@vega-ui/utils';

export type SwitchIndicatorProps = HTMLAttributes<HTMLSpanElement>

/**
 * A visual indicator element for the `Switch` component that represents
 * the movable thumb inside the switch track.
 */
export const SwitchIndicator: FC<SwitchIndicatorProps> = ({ className, ...props }) => {
  return (
    <span className={csx(style.indicator, className)} {...props} />
  )
}
