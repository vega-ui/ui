import { createContext, useContext } from 'react';
import type { Api, PageId } from '../data';

export type NoticeTone = 'success' | 'error' | 'info';

export interface Notice {
  title: string
  description?: string
  tone: NoticeTone
  action?: { label: string, onAction: () => void }
}

export interface WorkspaceContextValue {
  api: Api
  root: HTMLElement | null
  compact: boolean
  notify(notice: Notice): void
  navigate(page: PageId): void
}

export const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export const useWorkspace = () => {
  const context = useContext(WorkspaceContext);
  if (context === null) throw new Error('useWorkspace must be used inside the workspace template');
  return context;
};
