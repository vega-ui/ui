'use client';
import { FC, Ref, TableHTMLAttributes } from 'react';
import style from './style.module.css'
import { TableProvider } from './contexts';
import { csx } from '@vega-ui/utils';

export interface TableProps extends TableHTMLAttributes<HTMLTableElement> {
  /**
   * Defines the alignment strategy for table data cells.
   *
   * - 'start': Aligns content to the left
   * - 'center': Centers content
   * - 'end': Aligns content to the right
   * - 'between': Aligns the last column to the end and the others to the start
   */
  dataAlign?: 'start' | 'center' | 'end' | 'between'

  /**
   * Ref to the native HTML `<table>` element.
   * Useful for focus, measurement, or imperative access.
   */
  ref?: Ref<HTMLTableElement>
}

/** The Table component is a flexible, styled wrapper around the native table element that supports responsive layout, alignment control, and customizable container behavior for rendering structured data */
export const Table: FC<TableProps> = ({
  dataAlign = 'between',
  className,
  children,
  ref,
  ...props
}) => {
  return (
    <TableProvider dataAlign={dataAlign}>
      <table {...props} ref={ref}
             className={csx(style.table, className)} data-align={dataAlign}>
        {children}
      </table>
    </TableProvider>
  )
}