import { useEffect, useState, type FC } from 'react';
import { describe, expect, it } from 'vitest';

import { hydrate, trackGlobals } from './performance';

describe('Edge Cases', () => {
  it('counts only the document and window listeners and observers that are still live', () => {
    const globals = trackGlobals();
    const onKey = () => {};
    const controller = new AbortController();
    document.addEventListener('keydown', onKey);
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', onKey, { signal: controller.signal });
    const mutations = new MutationObserver(() => {});
    mutations.observe(document.body, { childList: true });
    const sizes = new ResizeObserver(() => {});
    sizes.observe(document.body);

    expect(globals()).toEqual({ documentListeners: 2, windowListeners: 1, mutationObservers: 1, resizeObservers: 1 });

    document.removeEventListener('keydown', onKey);
    controller.abort();
    mutations.disconnect();
    sizes.disconnect();

    expect(globals()).toEqual({ documentListeners: 1, windowListeners: 0, mutationObservers: 0, resizeObservers: 0 });
    document.removeEventListener('keydown', onKey, true);
  });

  it('counts the commits that follow hydration', async () => {
    const Settled: FC = () => {
      const [mounted, setMounted] = useState(false);
      useEffect(() => setMounted(true), []);

      return <span>{mounted ? 'client' : 'server'}</span>;
    };

    const still = await hydrate(<span>static</span>);
    const changed = await hydrate(<Settled />);

    expect(still.commitsAfterHydration()).toBe(0);
    expect(changed.commitsAfterHydration()).toBe(1);
  });
});
