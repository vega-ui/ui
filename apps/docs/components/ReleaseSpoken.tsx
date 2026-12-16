'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { getName, getRole } from '@/lib/a11y';
import styles from './ReleaseHighlights.module.css';

const SPOKEN = 'input, button, select, textarea, progress, meter, [role]:not([role="none"], [role="presentation"], [role="group"])';

const readValue = (element: Element) => {
  const text = element.getAttribute('aria-valuetext');
  if (text) return text;

  const now = element.getAttribute('aria-valuenow');
  if (now === null) return '';

  const min = Number(element.getAttribute('aria-valuemin') ?? 0);
  const max = Number(element.getAttribute('aria-valuemax') ?? 100);

  return `${Math.round(((Number(now) - min) / (max - min)) * 100)}%`;
};

const readState = (element: Element, role: string) => {
  if (element instanceof HTMLInputElement && element.type === 'range') return element.value;
  if (!(element instanceof HTMLInputElement) || element.type !== 'checkbox') return readValue(element);
  if (role === 'switch') return element.checked ? 'on' : 'off';

  return element.checked ? 'checked' : 'not checked';
};

export const ReleaseSpoken = ({ children }: { children: ReactNode }) => {
  const root = useRef<HTMLDivElement>(null);
  const [speech, setSpeech] = useState('');

  useEffect(() => {
    const element = root.current;
    if (!element) return;

    let target = element.querySelector(SPOKEN);
    const read = () => {
      if (!target) return;

      const role = getRole(target);
      setSpeech([getName(target), role === 'progressbar' ? 'progress bar' : role, readState(target, role)].filter(Boolean).join(', '));
    };
    const observer = new MutationObserver(read);
    const focus = (event: FocusEvent) => {
      if (!(event.target instanceof Element) || !event.target.matches(SPOKEN)) return;

      target = event.target;
      read();
    };

    read();
    observer.observe(element, { attributes: true, subtree: true });
    element.addEventListener('change', read);
    element.addEventListener('input', read);
    element.addEventListener('focusin', focus);

    return () => {
      observer.disconnect();
      element.removeEventListener('change', read);
      element.removeEventListener('input', read);
      element.removeEventListener('focusin', focus);
    };
  }, []);

  return (
    <div ref={root} className={styles.spoken}>
      {children}
      <q data-text-style='body-sm' className={styles.speech}>{speech}</q>
    </div>
  );
};
