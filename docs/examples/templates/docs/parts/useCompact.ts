import { useEffect, useState } from 'react';

const COMPACT_WIDTH = 560;

export function useCompact(element: HTMLElement | null) {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    if (element === null) return;

    const observer = new ResizeObserver(([entry]) => {
      setCompact(entry.contentRect.width <= COMPACT_WIDTH);
    });
    observer.observe(element);

    return () => observer.disconnect();
  }, [element]);

  return compact;
}
