import { useEffect, useState } from 'react';

export type RequestState<Param, Result> =
  | { status: 'loading', param: Param }
  | { status: 'error', param: Param, message: string }
  | { status: 'ready', param: Param, data: Result };

export function useRequest<Param, Result>(load: (param: Param, attempt: number) => Promise<Result>, param: Param) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<RequestState<Param, Result>>({ status: 'loading', param });

  useEffect(() => {
    let current = true;

    load(param, attempt).then(
      (data) => {
        if (current) setState({ status: 'ready', param, data });
      },
      (error: Error) => {
        if (current) setState({ status: 'error', param, message: error.message });
      },
    );

    return () => {
      current = false;
    };
  }, [load, param, attempt]);

  const retry = () => {
    setState({ status: 'loading', param });
    setAttempt(attempt + 1);
  };

  const update = (change: (data: Result) => Result) => {
    setState((previous) => {
      if (previous.status !== 'ready') return previous;
      return { ...previous, data: change(previous.data) };
    });
  };

  return { state, retry, update, pending: state.param !== param };
}
