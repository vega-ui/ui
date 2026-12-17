import { useEffect, useRef, useState } from 'react';

type Status = 'loading' | 'ready' | 'error';

interface RequestState<Data> {
  status: Status
  data: Data | undefined
}

export function useRequest<Data>(key: string, load: () => Promise<Data>) {
  const [state, setState] = useState<RequestState<Data>>({ status: 'loading', data: undefined });
  const [attempt, setAttempt] = useState(0);
  const loadRef = useRef(load);

  useEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    let active = true;

    setState((current) => ({ status: 'loading', data: current.data }));
    loadRef.current().then(
      (data) => {
        if (active) setState({ status: 'ready', data });
      },
      () => {
        if (active) setState((current) => ({ status: 'error', data: current.data }));
      },
    );

    return () => {
      active = false;
    };
  }, [key, attempt]);

  const retry = () => setAttempt(attempt + 1);

  return { ...state, retry };
}
