import { counters } from './hook.ts';
import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';
import { renders } from '@scenarios';
import { SCENARIOS, type Scenario } from './scenarios/shared.tsx';
import '@theme';

interface Mounted {
  container: HTMLElement
  root: Root
}

const WARMUP = 3;

const tick = () => new Promise<void>((resolve) => {
  const channel = new MessageChannel();
  channel.port1.onmessage = () => resolve();
  channel.port2.postMessage(null);
});

const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

const settle = async () => {
  document.body.getBoundingClientRect();
  await tick();
  document.body.getBoundingClientRect();
};

const mount = async (render: () => ReactNode) => {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  const start = performance.now();
  flushSync(() => root.render(<>{render()}</>));
  await settle();

  return { mounted: { container, root }, time: performance.now() - start };
};

const unmount = async ({ container, root }: Mounted) => {
  root.unmount();
  container.remove();
  for (const leftover of document.querySelectorAll('body > :not(script)')) leftover.remove();
  await tick();
};

const visible = (element: Element) => !element.closest('[hidden], [inert]');

const targets = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)].filter(visible);

const press = (target: HTMLElement) => {
  const init = { bubbles: true, cancelable: true, composed: true, button: 0, buttons: 1, pointerId: 7, pointerType: 'mouse', isPrimary: true };
  target.dispatchEvent(new PointerEvent('pointerdown', init));
  target.dispatchEvent(new MouseEvent('mousedown', init));
  target.dispatchEvent(new PointerEvent('pointerup', { ...init, buttons: 0 }));
  target.dispatchEvent(new MouseEvent('mouseup', { ...init, buttons: 0 }));
  target.click();
};

const pressKey = (key: string) => {
  const active = document.activeElement as HTMLElement;
  active.dispatchEvent(new KeyboardEvent('keydown', { key, code: key, bubbles: true, cancelable: true }));
  active.dispatchEvent(new KeyboardEvent('keyup', { key, code: key, bubbles: true, cancelable: true }));
};

const perform = (scenario: Scenario, target: HTMLElement, index: number) => {
  if (scenario.action === 'click') return press(target);
  if (scenario.action === 'focus') return target.focus();
  if (scenario.action === 'arrow-right') return pressKey('ArrowRight');
  if (scenario.action === 'arrow-alternate') return pressKey(index % 2 === 0 ? 'ArrowLeft' : 'ArrowRight');
  if (scenario.action === 'arrow-down') return pressKey('ArrowDown');
  document.execCommand('insertText', false, '1');
};

const focusTarget = (scenario: Scenario, container: HTMLElement, target: HTMLElement) => {
  if (scenario.action === 'click' || scenario.action === 'focus') return;
  if (scenario.action !== 'type' && container.contains(document.activeElement) && document.activeElement !== document.body) return;
  target.focus();
};

const run = async (key: string, runs: number) => {
  const scenario = SCENARIOS[key];
  const render = renders[key];
  const times: number[] = [];
  const rendered: number[] = [];
  const mutated: number[] = [];
  let mounted: Mounted | null = null;

  for (let index = 0; index < runs + WARMUP; index += 1) {
    const fresh = !mounted || scenario.remount || scenario.action === 'mount';
    if (fresh) {
      if (mounted) await unmount(mounted);
      counters.renders = 0;
      const result = await mount(render);
      mounted = result.mounted;
      if (scenario.action === 'mount') {
        if (index >= WARMUP) {
          times.push(result.time);
          rendered.push(counters.renders);
        }
        continue;
      }
      if (scenario.prepare) {
        const opener = targets(scenario.prepare)[0];
        if (opener) press(opener);
        await settle();
      }
    }
    const found = targets(scenario.target!);
    const target = found[scenario.pick ? scenario.pick(index, found.length) : 0];
    if (!target) break;
    focusTarget(scenario, mounted!.container, target);
    await settle();
    let mutations = 0;
    const observer = new MutationObserver((records) => {
      mutations += records.length;
    });
    observer.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
    counters.renders = 0;
    const start = performance.now();
    perform(scenario, target, index);
    await settle();
    const time = performance.now() - start;
    observer.disconnect();
    if (index >= WARMUP) {
      times.push(time);
      rendered.push(counters.renders);
      mutated.push(mutations);
    }
  }
  if (mounted) await unmount(mounted);
  if (times.length === 0) return null;

  return { time: median(times), renders: median(rendered), mutations: scenario.action === 'mount' ? null : median(mutated) };
};

window.bench = {
  scenarios: () => Object.keys(renders).map((key) => ({ key, component: SCENARIOS[key].component, scale: SCENARIOS[key].scale, action: SCENARIOS[key].action })),
  run,
};
document.title = 'ready';
