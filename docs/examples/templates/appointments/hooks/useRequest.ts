import { useEffect, useRef, useState } from 'react';

export type RequestStatus = 'loading' | 'error' | 'ready';

export interface RequestState<Result> {
  status: RequestStatus
  data: Result | undefined
  error: string
  retry: () => void
}

interface Settled<Result> {
  key: string
  data?: Result
  error?: string
}

export function useRequest<Result>(load: () => Promise<Result>, key: string): RequestState<Result> {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<Settled<Result> | null>(null);
  const latestLoad = useRef(load);
  const requestKey = `${key}#${attempt}`;

  useEffect(() => {
    latestLoad.current = load;
  });

  useEffect(() => {
    let active = true;

    latestLoad.current().then(
      (data) => {
        if (active) setSettled({ key: requestKey, data });
      },
      (reason: unknown) => {
        if (active) setSettled({ key: requestKey, error: reason instanceof Error ? reason.message : 'Something went wrong.' });
      },
    );

    return () => {
      active = false;
    };
  }, [requestKey]);

  const retry = () => setAttempt(attempt + 1);
  const current = settled?.key === requestKey ? settled : null;

  if (current === null) return { status: 'loading', data: undefined, error: '', retry };
  if (current.error !== undefined) return { status: 'error', data: undefined, error: current.error, retry };

  return { status: 'ready', data: current.data, error: '', retry };
}
