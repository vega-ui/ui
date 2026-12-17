'use client';

import { createContext } from '../../../internals/context';

export interface AccordionItemContextState {
  value: string
  open: boolean
  changeOpen(open: boolean): void
}

export const [AccordionItemProvider, useAccordionItemContext] = createContext<AccordionItemContextState>('AccordionItemContext', () => ({
  value: '',
  open: false,
  changeOpen() {},
}))
