import { FC, HTMLAttributes } from 'react';
import style from './style.module.css';
import { useSegmentedControlInternalContext } from '../../contexts';
import { csx } from '@vega-ui/utils';

export type SegmentedControlIndicatorProps = HTMLAttributes<HTMLDivElement>

/**
 * SegmentedControlIndicator
 *
 * A visual indicator that highlights the currently selected segment
 * within a `SegmentedControl`.
 *
 * The indicator is typically rendered as a movable "thumb" or background
 * element that animates between segments
 */
export const SegmentedControlIndicator: FC<SegmentedControlIndicatorProps> = ({ className, ...props }) => {
  const { disabled } = useSegmentedControlInternalContext()
  
  return (
    <div
      data-disabled={disabled || undefined}
      className={csx(style.indicator, className)}
      {...props}
    />
  )
}