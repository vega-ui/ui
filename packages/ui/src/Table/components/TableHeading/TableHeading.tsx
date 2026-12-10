'use client';
import { FC, PropsWithChildren, ThHTMLAttributes } from 'react';
import { csx } from '@vega-ui/utils';
import style from './style.module.css'

export type TableHeadingProps = ThHTMLAttributes<HTMLTableHeaderCellElement>

/** The TableHeading component represents a single `<th>` cell within the table header (`<thead>`) with its native attributes */
export const TableHeading: FC<PropsWithChildren<TableHeadingProps>> = ({ children, className, ...props }) => {
  return (
    <th {...props} className={csx(style.heading, className)}>
      {children}
    </th>
  )
}