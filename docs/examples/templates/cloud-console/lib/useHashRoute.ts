import { useEffect, useState } from 'react';
import type { PageId } from '../data';
import type { Route } from './context';
import { filterOf, serviceTypes, typeOf } from './services';

interface Visit {
  route: Route
  count: number
  previous?: Route
}

export interface NavigateOptions {
  replace?: boolean
}

const plainPages: PageId[] = ['overview', 'services', 'activity', 'billing', 'settings'];

const segment = (value: string) => `/${encodeURIComponent(value)}`;

export const hashOf = (route: Route) => {
  const tab = route.tab ? segment(route.tab) : '';
  if (route.page === 'new-cluster') return '#/services/new/cluster';
  if (route.page === 'new-service') return '#/services/new';
  if (route.page === 'service' && route.serviceId) return `#/services/${typeOf(route.serviceId)}${segment(route.serviceId)}/details${tab}`;
  if (route.page === 'services' && route.serviceId) return `#/services/${typeOf(route.serviceId)}${segment(route.serviceId)}`;
  if (route.page === 'services' && filterOf(route) !== 'all') return `#/services/${filterOf(route)}`;
  if (route.page === 'incident' && route.incidentId) return `#/activity${segment(route.incidentId)}`;
  if (route.page === 'settings') return `#/settings${tab}`;
  return `#/${route.page}`;
};

const decode = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return '';
  }
};

const serviceRoute = (serviceId: string, view: string, tab: string): Route => {
  if (view !== 'details') return { page: 'services', serviceId };
  return tab === '' ? { page: 'service', serviceId } : { page: 'service', serviceId, tab };
};

const servicesRoute = (first: string, second: string, third: string, fourth: string): Route => {
  if (first === '') return { page: 'services' };
  if (first === 'new') return second === 'cluster' ? { page: 'new-cluster' } : { page: 'new-service' };
  const type = serviceTypes.find((item) => item === first);
  if (type === undefined) return serviceRoute(first, second, third);
  if (second === '') return { page: 'services', filter: type };
  return serviceRoute(second, third, fourth);
};

export const routeOf = (hash: string): Route => {
  const [section = '', id = '', view = '', tab = '', rest = ''] = hash.replace(/^#\/?/, '').split('/').map(decode);

  if (section === 'services') return servicesRoute(id, view, tab, rest);
  if (section === 'activity' && id !== '') return { page: 'incident', incidentId: id };
  if (section === 'settings' && id !== '') return { page: 'settings', tab: id };

  const page = plainPages.find((item) => item === section);
  return { page: page ?? 'overview' };
};

const sameScreen = (first: Route, second: Route) => {
  if (first.page !== second.page) return false;
  if (first.page === 'services') return (filterOf(first) === 'all') === (filterOf(second) === 'all');
  if (first.page === 'settings') return true;
  return hashOf({ ...first, tab: undefined }) === hashOf({ ...second, tab: undefined });
};

const currentHash = () => (typeof window === 'undefined' ? '' : window.location.hash);

const framed = () => window.self !== window.top;

const go = (hash: string, replace = false) => {
  if (replace || framed()) window.location.replace(hash);
  else window.location.hash = hash;
};

export function useHashRoute() {
  const [visit, setVisit] = useState<Visit>(() => ({ route: routeOf(currentHash()), count: 0 }));

  useEffect(() => {
    const restore = () => {
      const route = routeOf(window.location.hash);
      if (window.location.hash !== '' && window.location.hash !== hashOf(route)) window.location.replace(hashOf(route));
      setVisit((previous) => {
        if (hashOf(route) === hashOf(previous.route)) return previous;
        if (sameScreen(route, previous.route)) return { route: { ...previous.route, serviceId: route.serviceId, tab: route.tab, filter: route.filter }, count: previous.count, previous: previous.route };
        return { route, count: previous.count + 1, previous: previous.route };
      });
    };

    restore();
    window.addEventListener('hashchange', restore);
    return () => window.removeEventListener('hashchange', restore);
  }, []);

  const navigate = (route: Route, options: NavigateOptions = {}) => {
    setVisit((previous) => {
      const stay = sameScreen(route, previous.route) && hashOf(route) !== hashOf(previous.route);
      return { route, count: stay ? previous.count : previous.count + 1, previous: previous.route };
    });
    if (window.location.hash !== hashOf(route)) go(hashOf(route), options.replace);
  };

  const goBack = (fallback: Route) => {
    if (visit.previous !== undefined && !framed()) {
      window.history.back();
      return;
    }
    navigate(visit.previous ?? fallback, { replace: true });
  };

  const changeTab = (tab: string) => {
    const route = { ...visit.route, tab };
    setVisit({ route, count: visit.count, previous: visit.previous });
    go(hashOf(route));
  };

  return { visit, navigate, goBack, changeTab };
}
