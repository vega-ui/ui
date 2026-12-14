import { Profiler, type ProfilerOnRenderCallback, type ReactNode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { onTestFinished, vi } from 'vitest';

export const countRenders = () => {
  const counts = new Map<string, number>();
  const onRender: ProfilerOnRenderCallback = (id) => {
    counts.set(id, (counts.get(id) ?? 0) + 1);
  };

  return { onRender, counts: () => Object.fromEntries(counts), clear: () => counts.clear() };
};

type Listener = EventListenerOrEventListenerObject | null;

const restoreAfterTest = (...spies: { mockRestore: () => void }[]) => {
  onTestFinished(() => {
    for (const spy of spies) spy.mockRestore();
  });
};

const isCapture = (options?: boolean | EventListenerOptions) => {
  if (typeof options === 'boolean') return options;
  return Boolean(options?.capture);
};

const trackListeners = (target: EventTarget) => {
  const live = new Map<string, Set<Listener>>();
  const { addEventListener, removeEventListener } = target;

  const adding = vi.spyOn(target, 'addEventListener').mockImplementation(function (this: EventTarget, type, listener, options) {
    const key = `${type}:${isCapture(options)}`;
    const listeners = live.get(key) ?? new Set();
    live.set(key, listeners);
    listeners.add(listener);
    const signal = typeof options === 'object' ? options.signal : undefined;
    signal?.addEventListener('abort', () => listeners.delete(listener), { once: true });
    addEventListener.call(this, type, listener, options);
  });
  const removing = vi.spyOn(target, 'removeEventListener').mockImplementation(function (this: EventTarget, type, listener, options) {
    live.get(`${type}:${isCapture(options)}`)?.delete(listener);
    removeEventListener.call(this, type, listener, options);
  });
  restoreAfterTest(adding, removing);

  return () => [...live.values()].reduce((total, listeners) => total + listeners.size, 0);
};

interface Observer {
  observe(target: Node, options?: object): void
  disconnect(): void
}

const trackObservers = (prototype: Observer) => {
  const live = new Set<object>();
  const { observe, disconnect } = prototype;

  const observing = vi.spyOn(prototype, 'observe').mockImplementation(function (this: object, target, options) {
    live.add(this);
    observe.call(this, target, options);
  });
  const disconnecting = vi.spyOn(prototype, 'disconnect').mockImplementation(function (this: object) {
    live.delete(this);
    disconnect.apply(this);
  });
  restoreAfterTest(observing, disconnecting);

  return () => live.size;
};

export const trackGlobals = () => {
  const documentListeners = trackListeners(document);
  const windowListeners = trackListeners(window);
  const mutationObservers = trackObservers(MutationObserver.prototype);
  const resizeObservers = trackObservers(ResizeObserver.prototype);

  return () => ({
    documentListeners: documentListeners(),
    windowListeners: windowListeners(),
    mutationObservers: mutationObservers(),
    resizeObservers: resizeObservers(),
  });
};

export const runningAnimations = () => document.getAnimations().filter((animation) => animation.playState === 'running').length;

export const hydrate = async (tree: ReactNode) => {
  const container = document.createElement('div');
  container.innerHTML = renderToString(tree);
  document.body.append(container);
  let updates = 0;
  let markHydrated = () => {};
  const hydrated = new Promise<void>((resolve) => {
    markHydrated = resolve;
  });
  const onRender: ProfilerOnRenderCallback = (_, phase) => {
    if (phase === 'mount') markHydrated();
    else updates += 1;
  };
  const root = hydrateRoot(container, <Profiler id='hydrated' onRender={onRender}>{tree}</Profiler>);
  await hydrated;
  await new Promise((resolve) => setTimeout(resolve, 50));
  onTestFinished(() => {
    root.unmount();
    container.remove();
  });

  return { container, commitsAfterHydration: () => updates };
};
