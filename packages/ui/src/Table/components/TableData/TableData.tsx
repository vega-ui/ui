'use client';
import { FC, TdHTMLAttributes } from 'react';
import { csx } from '@vega-ui/utils';
import style from './style.module.css'

export type TableDataProps = TdHTMLAttributes<HTMLTableDataCellElement>

/** The TableData component represents a single `<td>` cell within a Table with its native attributes */
export const TableData: FC<TableDataProps> = ({ children, className, ...props }) => {
  return (
    <td {...props} className={csx(style.data, className)}>
      {children}
    </td>
  )
}