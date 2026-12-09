'use client';

import { createContext } from '../../../internals/context';

export interface TreeItemContextState {
  value: string | null
  level: number
}

export const [TreeItemProvider, useTreeItemContext] = createContext<TreeItemContextState>('TreeItemContext', {
  value: null,
  level: 0,
})
