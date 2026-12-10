'use client';
import { FC, Ref, TableHTMLAttributes } from 'react';
import style from './style.module.css'
import { csx } from '@vega-ui/utils';

export interface TableProps extends TableHTMLAttributes<HTMLTableElement> {
  /**
   * Ref to the native HTML `<table>` element.
   * Useful for focus, measurement, or imperative access.
   */
  ref?: Ref<HTMLTableElement>
}

/** The Table component is a flexible, styled wrapper around the native table element that supports responsive layout and customizable container behavior for rendering structured data */
export const Table: FC<TableProps> = ({
  className,
  children,
  ref,
  ...props
}) => {
  return (
    <table {...props} ref={ref} className={csx(style.table, className)}>
      {children}
    </table>
  )
}