import { useEffect, useState } from 'react';
import type { ResourceKind, Resources } from '../data';
import { useWorkspace } from './context';

export type ResourceState<Data> =
  | { status: 'loading' }
  | { status: 'error', message: string }
  | { status: 'ready', data: Data };

export const useResource = <Kind extends ResourceKind>(kind: Kind) => {
  const { api } = useWorkspace();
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
