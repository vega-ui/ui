import { createContext, useContext } from 'react';
import type { AiApi, AiData } from '../ai';
import type { CdnApi, Distribution } from '../cdn';
import type { Api, PageId, RegionId } from '../data';
import type { Layout } from './useLayout';
import type { NavigateOptions } from './useHashRoute';
import type { Loader } from './useResource';

export type NoticeTone = 'success' | 'error' | 'info' | 'loading';

export interface Notice {
  title: string
  description?: string
  tone: NoticeTone
  action?: { label: string, onAction(): void }
}

export type ServiceFilter = 'all' | 'clusters' | 'cdn' | 'ai';

export type CreateKind = 'cluster' | 'distribution' | 'gpu' | 'model' | 'fine-tune';

export interface Route {
  page: PageId
  serviceId?: string
  tab?: string
  incidentId?: string
  filter?: ServiceFilter
  intent?: string
}

export type Scope = RegionId | 'all';

export interface ConsoleContextValue {
  api: Api
  cdn: CdnApi
  ai: AiApi
  layout: Layout
  root: HTMLElement | null
  notify(notice: Notice): void
  navigate(route: Route, options?: NavigateOptions): void
  goBack(fallback: Route): void
  create(kind: CreateKind): void
  aiData: Loader<AiData>
  distributions: Loader<Distribution[]>
}

export const ConsoleContext = createContext<ConsoleContextValue | null>(null);

export const useConsole = () => {
  const context = useContext(ConsoleContext);
  if (context === null) throw new Error('useConsole must be used inside the cloud console');
  return context;
};
