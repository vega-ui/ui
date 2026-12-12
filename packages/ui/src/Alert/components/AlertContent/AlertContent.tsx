import { DetailedHTMLProps, FC, HTMLAttributes } from 'react';
import { csx } from '@vega-ui/utils';
import style from './style.module.css'

export type AlertContentProps = DetailedHTMLProps<HTMLAttributes<HTMLDivElement>, HTMLDivElement>

/**
 * AlertContent is the column of an Alert that holds its text, such as a title and a message. It takes the rest of the row next to the icon.
 */
export const AlertContent: FC<AlertContentProps> = ({ className, ...props }) => {
  return <div className={csx(style.content, className)} {...props} />
}
