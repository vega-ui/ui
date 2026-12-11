import { FC, HTMLAttributes } from 'react';
import { csx } from '@vega-ui/utils';
import style from './style.module.css'

export type TableCaptionProps = HTMLAttributes<HTMLTableCaptionElement>

/** The TableCaption component names the table with a native `<caption>`, placed first inside `Table`, above the table and aligned to the start */
export const TableCaption: FC<TableCaptionProps> = ({ className, ...props }) => {
  return <caption {...props} className={csx(style.caption, className)} />
}
