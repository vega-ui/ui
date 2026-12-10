'use client';

import { createContext } from '../../../internals/context';

export interface TableContextData {
  dataAlign?: 'start' | 'center' | 'end' | 'between'
}

export const [TableProvider, useTableContext] = createContext<TableContextData>('TableContext', {
  dataAlign: undefined,
})