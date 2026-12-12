import { DetailedHTMLProps, FC, HTMLAttributes } from 'react';
import style from './style.module.css'
import { csx } from '@vega-ui/utils';
import { AlertAppearance, AlertVariant } from './types';
import { TextStyle } from '../Text';

export interface AlertProps extends DetailedHTMLProps<HTMLAttributes<HTMLDivElement>, HTMLDivElement> {
   /**
   * Visual style of the alert.
   * Determines background color, border, and icon style.
   *
   * - 'success': Indicates a positive or successful action
   * - 'error': Indicates an error or failure
   * - 'warning': Indicates a caution or risk
   * - 'info': Neutral informational message
   */
  variant?: AlertVariant

  /**
   * Visual appearance of the badge.
   * Defines how the badge is styled (background, border, etc.).
   */
  appearance?: AlertAppearance

  /**
   * Text style from the theme for the content of the alert: font size, line height, weight and letter spacing.
   * `AlertIcon` takes its size from it and sits in the middle of its first line, so set the style of the first line, usually the title.
   */
  textStyle?: TextStyle
}

/** An Alert is a UI component that displays important messages, such as warnings, errors, or confirmations, to grab user attention. */
export const Alert: FC<AlertProps> = ({
  variant = 'info',
  appearance = 'fill',
  textStyle = 'label-lg',
  className,
  children,
  ref,
  ...props
}) => {
  return (
    <div
      ref={ref}
      data-appearance={appearance}
      data-variant={variant}
      data-text-style={textStyle}
      className={csx(style.alert, className)}
      {...props}
    >
      {children}
    </div>
  )
}