import { createContext, useContext } from 'react';
import type { Scope } from './context';

export interface ScopeValue {
  scope: Scope
  setScope(scope: Scope): void
}

export const ScopeContext = createContext<ScopeValue>({ scope: 'all', setScope: () => undefined });

export const useScope = () => useContext(ScopeContext);
