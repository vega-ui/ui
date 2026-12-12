import { CSSProperties, FC, HTMLAttributes } from 'react';

import { clamp, csx } from '@vega-ui/utils';
import { getMeterState } from './helpers';
import { MeterSize, MeterVariant } from './types';
import styles from './style.module.css'

export interface MeterProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Visual size of the meter component.
   * Typically maps to predefined size tokens in a design system.
   */
  size?: MeterSize

  /**
   * Visual variant of the meter (e.g., for styling themes).
   */
  variant?: MeterVariant

  /**
   * Maximum possible value of the meter.
   * Default is 1.
   */
  max?: number

  /**
   * Minimum possible value of the meter.
   * Default is 0.
   */
  min?: number

  /**
   * The current numeric value displayed by the meter, clamped between `min`
   * and `max`. Defaults to `0`, like a native `<meter>`.
   */
  value?: number

  /**
   * The optimal value, like the `optimum` of a native `<meter>`: the region
   * of `low` and `high` it falls in is good, the next one warn and the far
   * one bad; with an optimum between `low` and `high` both sides are warn.
   * Without it, the middle of `min` and `max` once `low` or `high` is
   * given; a meter with none of the three has no state.
   */
  optimum?: number

  /**
   * The upper bound of the low region, like the `low` of a native
   * `<meter>`.
   */
  low?: number

  /**
   * The lower bound of the high region, like the `high` of a native
   * `<meter>`.
   */
  high?: number
}

/** Meter is a UI component used to display a scalar measurement within a known range, often represents values like disk usage, temperature, or performance levels relative to a minimum and maximum threshold. */
export const Meter: FC<MeterProps> = ({
  className,
  size = 'md',
  variant = 'primary',
  min = 0,
  max = 1,
  value = 0,
  optimum,
  low,
  high,
  style,
  ...props
}) => {
  const state = getMeterState({ value, optimum, low, high, min, max })
  const top = Math.max(min, max)
  const mergedStyle = { ...style, '--meter-value': value, '--meter-min': min, '--meter-max': max } as CSSProperties

  return (
    <div
      role='meter'
      data-state={state}
      aria-valuenow={clamp(min, value, top)}
      aria-valuemax={top}
      aria-valuemin={min}
      className={csx(styles.meter, className)}
      style={mergedStyle}
      data-variant={variant}
      data-size={size}
      {...props}
    />
  );
}