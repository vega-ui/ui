'use client';

import { createContext } from '../../../internals/context';

export interface TreeItemContextState {
  value: string | null
  ancestors: readonly string[]
  disabled: boolean
  announce?: (text: string) => void
}

export const [TreeItemProvider, useTreeItemContext] = createContext<TreeItemContextState>('TreeItemContext', () => ({
  value: null,
  ancestors: [],
  disabled: false,
}))
