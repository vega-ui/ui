'use client';

import { createContext } from '../../../internals/context';

export interface ListboxGroupContextState {
  disabled: boolean
}

export const [ListboxGroupProvider, useListboxGroupContext] = createContext<ListboxGroupContextState>('ListboxGroupContext', () => ({
  disabled: false,
}))
