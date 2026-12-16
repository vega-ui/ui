import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ResourceKind, Resources } from '../data';
import { useConsole } from './context';

export type ResourceState<Data> =
  | { status: 'loading' }
  | { status: 'error', message: string }
  | { status: 'ready', data: Data };

export const useResource = <Kind extends ResourceKind>(kind: Kind) => {
  const { api } = useConsole();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<ResourceState<Resources[Kind]>>(() => {
    const cached = api.peek(kind);
    if (cached === undefined) return { status: 'loading' };
    return { status: 'ready', data: cached };
  });

  useEffect(() => {
    if (attempt === 0 && api.peek(kind) !== undefined) return;

    let active = true;
    api.load(kind).then(
      (data) => {
        if (active) setState({ status: 'ready', data });
      },
      (error: Error) => {
        if (active) setState({ status: 'error', message: error.message });
      },
    );

    return () => {
      active = false;
    };
  }, [api, kind, attempt]);

  const retry = () => {
    setState({ status: 'loading' });
    setAttempt(attempt + 1);
  };

  const update = (data: Resources[Kind]) => setState({ status: 'ready', data });

  return { state, retry, update };
};

export function useLoader<Data>(load: () => Promise<Data>, key: string) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<ResourceState<Data> & { key?: string }>({ status: 'loading' });
  const loadRef = useRef(load);

  useLayoutEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    let active = true;
    loadRef.current().then(
      (data) => {
        if (active) setState({ status: 'ready', data, key });
      },
      (error: Error) => {
        if (active) setState({ status: 'error', message: error.message, key });
      },
    );

    return () => {
      active = false;
    };
  }, [key, attempt]);

  const retry = () => {
    setState({ status: 'loading' });
    setAttempt(attempt + 1);
  };

  const update = (data: Data) => setState({ status: 'ready', data, key });

  const current: ResourceState<Data> = state.key === key ? state : { status: 'loading' };
  return { state: current, retry, update };
}

export type Loader<Data> = ReturnType<typeof useLoader<Data>>;
