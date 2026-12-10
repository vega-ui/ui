import { CSSProperties, FC, HTMLAttributes } from 'react';

import styles from './style.module.css'
import { clamp, csx } from '@vega-ui/utils';
import { ProgressSize, ProgressVariant } from './types';

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Visual size of the progress bar.
   */
  size?: ProgressSize

  /**
   * Visual style of the progress bar.
   * Typically mapped to theme color variants.
   */
  variant?: ProgressVariant

  /**
   * Maximum value of the progress range, from `0`. Default is 100, for
   * percents, where a native `<progress>` defaults to `1`; a `max` that is
   * not above `0` falls back to it.
   */
  max?: number

  /**
   * Current value representing the progress completion, clamped between `0`
   * and `max`. Without it the progress is indeterminate, like a native
   * `<progress>`: it shows a looping animation and announces no value.
   */
  value?: number
}

/** Progress is a UI component that visually represents the completion status of a task or operation, typically as a horizontal bar that fills from 0% to 100%, indicating how much of the process is done and how much remains. */
export const Progress: FC<ProgressProps> = ({
  className,
  size = 'md',
  variant = 'primary',
  max = 100,
  value,
  style,
  ...props
}) => {
  const top = max > 0 ? max : 100
  const now = value === undefined ? undefined : clamp(0, value, top)
  const mergedStyle = {
    '--progress-value': now,
    '--progress-max': top,
    ...style,
  } as CSSProperties
  
  return (
    <div
      role='progressbar'
      data-indeterminate={now === undefined || undefined}
      aria-valuemax={top}
      aria-valuemin={0}
      aria-valuenow={now}
      className={csx(styles.progress, className)}
      data-variant={variant}
      data-size={size}
      style={mergedStyle}
      {...props}
    />
  );
}