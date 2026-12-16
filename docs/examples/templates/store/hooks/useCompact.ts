import { useLayoutEffect, useState } from 'react';

const COMPACT_WIDTH = 480;

export const useCompact = (element: HTMLElement | null) => {
  const [compact, setCompact] = useState(false);

  useLayoutEffect(() => {
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => setCompact(entry.contentRect.width <= COMPACT_WIDTH));
    observer.observe(element);

    return () => observer.disconnect();
  }, [element]);

  return compact;
};
