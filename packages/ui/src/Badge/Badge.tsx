import { DetailedHTMLProps, FC, HTMLAttributes } from 'react';
import style from './style.module.css'
import { csx } from '@vega-ui/utils';
import { BadgeAppearance, BadgeVariant } from './types';

export interface BadgeProps extends DetailedHTMLProps<HTMLAttributes<HTMLSpanElement>, HTMLSpanElement> {
  /**
   * Semantic color style of the badge.
   * Indicates the meaning or status represented by the badge.
   *
   * - 'success': For positive/confirmed status
   * - 'error': For error/negative status
   * - 'warning': For cautionary/in-progress status
   * - 'info': For informational status
   * - 'neutral': For labels without a status, like tags, counts or plain states
   */
  variant?: BadgeVariant

  /**
   * Visual appearance of the badge.
   * Defines how the badge is styled (background, border, etc.).
   */
  appearance?: BadgeAppearance
}

/** A Badge is a UI component that displays small status indicators, counts, or labels, often used to highlight notifications, message counts, or item statuses on top of icons or other UI elements. */
export const Badge: FC<BadgeProps> = ({
  variant = 'success',
  className,
  children,
  appearance = 'ghost',
  ref,
  ...props
}) => {
  return (
    <span ref={ref} data-variant={variant} data-appearance={appearance} className={csx(style.badge, className)} {...props}>
      {children}
    </span>
  )
}