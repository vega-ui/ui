import type { Route, ServiceFilter } from './context';

export type ServiceKind = 'cluster' | 'distribution' | 'endpoint' | 'job' | 'gpu';

export const kindOf = (id: string): ServiceKind => {
  if (id.startsWith('cdn-')) return 'distribution';
  if (id.startsWith('ep-')) return 'endpoint';
  if (id.startsWith('job-')) return 'job';
  if (id.startsWith('gc-')) return 'gpu';
  return 'cluster';
};

export const kindLabels: Record<ServiceKind, string> = {
  cluster: 'Cluster',
  distribution: 'CDN distribution',
  endpoint: 'Model endpoint',
  job: 'AI job',
  gpu: 'GPU cluster',
};


export type ServiceType = Exclude<ServiceFilter, 'all'>;

export const serviceTypes: ServiceType[] = ['clusters', 'cdn', 'ai'];

export const typeLabels: Record<ServiceType, string> = { clusters: 'Clusters', cdn: 'CDN', ai: 'AI' };

export const typeOf = (id: string): ServiceType => {
  const kind = kindOf(id);
  if (kind === 'cluster') return 'clusters';
  if (kind === 'distribution') return 'cdn';
  return 'ai';
};

export const filterOf = (route: Route): ServiceFilter => {
  if (route.filter !== undefined) return route.filter;
  if (route.serviceId !== undefined) return typeOf(route.serviceId);
  return 'all';
};
