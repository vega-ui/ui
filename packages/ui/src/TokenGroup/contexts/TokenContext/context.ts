'use client';

import { createContext } from '../../../internals/context';

export interface TokenContextState {
  value: string
  disabled: boolean
}

export const [TokenProvider, useTokenContext] = createContext<TokenContextState>('TokenContext', () => ({ value: '', disabled: false }))
