import { FC } from 'react';
import { csx } from '@vega-ui/utils';
import { Text, TextProps } from '../../../Text';
import style from './style.module.css';

export type AlertContentProps = TextProps

/**
 * AlertContent renders the main textual content of an Alert.
 * It is intended for descriptive or supporting text displayed
 * inside the alert container.
 *
 * The component uses the Text primitive for consistent typography
 * and renders its content in a `<div>`, so it can hold paragraphs and lists.
 * A predefined text size is applied to ensure visual hierarchy within the Alert.
 */
export const AlertContent: FC<AlertContentProps> = ({ children, className, ...props }) => {
  return (
    <Text asChild textStyle='body-sm' className={csx(style.text, className)} {...props}>
      <div>{children}</div>
    </Text>
  )
}