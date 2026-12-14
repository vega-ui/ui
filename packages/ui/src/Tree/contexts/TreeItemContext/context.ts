'use client';

import { createContext } from '../../../internals/context';

export interface TreeItemContextState {
  value: string | null
  ancestors: readonly string[]
  disabled: boolean
}

export const [TreeItemProvider, useTreeItemContext] = createContext<TreeItemContextState>('TreeItemContext', () => ({
  value: null,
  ancestors: [],
  disabled: false,
}))
