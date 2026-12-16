import { useEffect, useState } from 'react';

export type Layout = 'desktop' | 'tablet' | 'mobile';

const getLayout = (width: number): Layout => {
  if (width >= 1000) return 'desktop';
  if (width > 480) return 'tablet';
  return 'mobile';
};

export function useLayout(element: HTMLElement | null) {
  const [layout, setLayout] = useState<Layout>('desktop');

  useEffect(() => {
    if (element === null) return;

    const observer = new ResizeObserver(([entry]) => setLayout(getLayout(entry.contentRect.width)));
    observer.observe(element);

    return () => observer.disconnect();
  }, [element]);

  return layout;
}
