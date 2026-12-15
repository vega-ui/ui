'use client';

import { createContext } from '../../../internals/context';
import { AccordionSize } from '../../types';

export interface AccordionItemContextState {
  value: string
  open: boolean
  size: AccordionSize
  changeOpen(open: boolean): void
}

export const [AccordionItemProvider, useAccordionItemContext] = createContext<AccordionItemContextState>('AccordionItemContext', () => ({
  value: '',
  open: false,
  size: 'md',
  changeOpen() {},
}))
