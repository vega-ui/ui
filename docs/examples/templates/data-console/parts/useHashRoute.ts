import { useEffect, useLayoutEffect, useRef } from 'react';

const readPath = () => window.location.hash.replace(/^#\/?/, '');

export function useHashRoute(route: string | null, onRestore: (path: string) => string) {
  const restoreRef = useRef(onRestore);
  const lastRoute = useRef<string | null>(null);

  useLayoutEffect(() => {
    restoreRef.current = onRestore;
  });

  useEffect(() => {
    const restore = () => {
      lastRoute.current = restoreRef.current(readPath());
    };
    window.addEventListener('popstate', restore);
    window.addEventListener('hashchange', restore);

    return () => {
      window.removeEventListener('popstate', restore);
      window.removeEventListener('hashchange', restore);
    };
  }, []);

  useEffect(() => {
    if (route === null || route === lastRoute.current) return;

    if (lastRoute.current === null) {
      lastRoute.current = restoreRef.current(readPath());
      return;
    }

    lastRoute.current = route;
    if (readPath() === route) return;

    if (window.self !== window.top) {
      window.location.replace(`#/${route}`);
      return;
    }

    window.history.pushState(window.history.state, '', `#/${route}`);
  }, [route]);
}
