import { useEffect, useState } from 'react';

export type Layout = 'desktop' | 'tablet' | 'mobile';

const WIDE = 1280;

const getLayout = (width: number): Layout => {
  if (width >= 1000) return 'desktop';
  if (width > 480) return 'tablet';
  return 'mobile';
};

export function useLayout() {
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const [layout, setLayout] = useState<Layout>('desktop');
  const [wide, setWide] = useState(true);

  useEffect(() => {
    if (root === null) return;

    const observer = new ResizeObserver(([entry]) => {
      setLayout(getLayout(entry.contentRect.width));
      setWide(entry.contentRect.width >= WIDE);
    });
    observer.observe(root);

    return () => observer.disconnect();
  }, [root]);

  return { root, setRoot, layout, wide };
}
