import { useLayoutEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react';
import type { Route } from '../context';
import { CATEGORIES } from '../data';

const HOME: Route = { page: 'home' };

const decode = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return '';
  }
};

export const hashOf = (route: Route) => {
  if (route.page === 'home') return '#/';
  if (route.page === 'shop') return route.category ? `#/shop/${route.category}` : '#/shop';
  if (route.page === 'search') return `#/search/${encodeURIComponent(route.text)}`;
  if (route.page === 'product') return `#/product/${encodeURIComponent(route.productId)}`;
  if (route.page === 'checkout') return `#/checkout/${route.step}`;
  if (route.page === 'confirmation') return `#/confirmation/${encodeURIComponent(route.orderId)}`;
  if (route.page === 'order') return `#/orders/${encodeURIComponent(route.orderId)}`;
  if (route.page === 'wishlist') return '#/saved';
  return `#/${route.page}`;
};

export const parseHash = (hash: string): Route => {
  const [page = '', param = ''] = hash.replace(/^#\/?/, '').split('/');
  const value = decode(param);

  if (page === 'shop') {
    if (value === '') return { page: 'shop' };
    const category = CATEGORIES.find((item) => item.id === value);
    if (!category) return HOME;
    return { page: 'shop', category: category.id };
  }
  if (page === 'search' && value.trim() !== '') return { page: 'search', text: value };
  if (page === 'product' && value !== '') return { page: 'product', productId: value };
  if (page === 'bag') return { page: 'bag' };
  if (page === 'checkout') {
    const step = Number(value);
    if (step === 2 || step === 3) return { page: 'checkout', step };
    return { page: 'checkout', step: 1 };
  }
  if (page === 'confirmation' && value !== '') return { page: 'confirmation', orderId: value };
  if (page === 'orders') {
    if (value === '') return { page: 'orders' };
    return { page: 'order', orderId: value };
  }
  if (page === 'saved') return { page: 'wishlist' };

  return HOME;
};

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
};

const readHash = () => window.location.hash;

const readServerHash = () => '';

const RESTORE_TIMEOUT = 2000;

export function useHashRoute(scrollRef: RefObject<HTMLElement | null>) {
  const hash = useSyncExternalStore(subscribe, readHash, readServerHash);
  const [pushed, setPushed] = useState<Route | null>(null);
  const positions = useRef(new Map<string, number>());
  const fresh = useRef(false);
  const route = pushed && hashOf(pushed) === hash ? pushed : parseHash(hash);

  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;

    const target = fresh.current ? 0 : positions.current.get(hash) ?? 0;
    fresh.current = false;
    scroller.scrollTop = target;
    if (target === 0) return;

    const observer = new ResizeObserver(() => {
      scroller.scrollTop = target;
      if (scroller.scrollTop >= target - 1) observer.disconnect();
    });
    const stop = () => observer.disconnect();
    const timer = window.setTimeout(stop, RESTORE_TIMEOUT);

    for (const child of scroller.children) observer.observe(child);
    scroller.addEventListener('wheel', stop);
    scroller.addEventListener('touchstart', stop);

    return () => {
      stop();
      window.clearTimeout(timer);
      scroller.removeEventListener('wheel', stop);
      scroller.removeEventListener('touchstart', stop);
    };
  }, [hash, scrollRef]);

  const navigate = (next: Route) => {
    const nextHash = hashOf(next);
    setPushed(next);
    if (nextHash === hash) {
      scrollRef.current?.scrollTo({ top: 0 });
      return;
    }
    fresh.current = true;
    if (window.self !== window.top) {
      window.location.replace(nextHash);
      return;
    }
    window.location.hash = nextHash;
  };

  const rememberScroll = () => {
    const scroller = scrollRef.current;
    if (scroller) positions.current.set(hash, scroller.scrollTop);
  };

  return { hash, route, navigate, rememberScroll };
}
