import { useLayoutEffect, useState } from 'react';

export type LayoutSize = 'compact' | 'medium' | 'wide';

const FULL_SIDEBAR_WIDTH = 1280;

const sizeOf = (width: number): LayoutSize => {
  if (width < 640) return 'compact';
  if (width < 1000) return 'medium';

  return 'wide';
};

export const useLayoutSize = (element: HTMLElement | null) => {
  const [size, setSize] = useState<LayoutSize>('wide');
  const [fullSidebar, setFullSidebar] = useState(true);
  const [touch, setTouch] = useState(false);

  useLayoutEffect(() => {
    if (!element) return;

    setTouch(window.matchMedia('(hover: none)').matches);

    const observer = new ResizeObserver(([entry]) => {
      setSize(sizeOf(entry.contentRect.width));
      setFullSidebar(entry.contentRect.width >= FULL_SIDEBAR_WIDTH);
    });
    observer.observe(element);

    return () => observer.disconnect();
  }, [element]);

  return { size, fullSidebar, touch };
};
