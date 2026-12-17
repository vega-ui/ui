'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Scheme } from '@/lib/theme';
import { useDictionary } from './LocaleProvider';
import styles from './HeroShowcase.module.css';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

const DESKTOP_WIDTH = 1200;
const MOBILE_WIDTH = 390;
const MAX_MARKS = 24;
const TARGETS = 'h1, h2, h3, form, [role="radiogroup"], [role="listbox"], [role="option"], [role="combobox"], [role="switch"], [role="status"], [popover], dialog, textarea, input:not([type="radio"]), button, time';

interface Mark {
  label: string
  nested: boolean
  repeat: boolean
  top: number
  left: number
  width: number
  height: number
}

interface HeroShowcaseProps {
  name: string
  scheme: Scheme
  style: CSSProperties
  tuned: boolean
  dir: string
  inspect: boolean
  watch: unknown
}

const describe = (element: Element) => {
  const role = element.getAttribute('role');
  const radios = element.querySelectorAll('input[type="radio"]').length;
  if (role === 'radiogroup' && radios > 0) return `role="radiogroup" · ${radios} × <input type="radio">`;
  if (role) return `role="${role}"`;

  const type = element.getAttribute('type');
  const tag = element.tagName.toLowerCase();
  if (tag === 'input' && type) return `<input type="${type}">`;

  return `<${tag}>`;
};

const target = (element: Element) => {
  if (element.matches('input[type="checkbox"]')) return element.closest('label') ?? element;

  return element;
};

export const HeroShowcase = ({ name, scheme, style, tuned, dir, inspect, watch }: HeroShowcaseProps) => {
  const t = useDictionary().templates;
  const ref = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [width, setWidth] = useState(0);
  const [source, setSource] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [marks, setMarks] = useState<Mark[]>([]);
  const query = `?embed&theme=${scheme}&dir=${dir}`;

  const canvas = width < 640 ? MOBILE_WIDTH : DESKTOP_WIDTH;
  const scale = Math.min(1, width / canvas);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (width === 0 || source) return;

    setSource(`${basePath}/templates/${name}/app/${query}`);
  }, [width, source, name, query]);

  useEffect(() => {
    const view = frameRef.current?.contentWindow;
    if (!loaded || !view || view.location.search === query) return;

    view.history.replaceState(null, '', `${query}${view.location.hash}`);
  }, [loaded, query]);

  useEffect(() => {
    const frameDocument = frameRef.current?.contentDocument;
    if (!loaded || !frameDocument) return;

    const declarations = Object.entries(style).map(([property, value]) => `${property}: ${value};`);
    if (tuned) declarations.push('--br-ratio: var(--theme-ratio);');

    const sheet = frameDocument.getElementById('hero-tokens') ?? frameDocument.head.appendChild(frameDocument.createElement('style'));
    sheet.id = 'hero-tokens';
    sheet.textContent = `:root .light, :root .dark { ${declarations.join(' ')} }`;
  }, [loaded, style, tuned]);

  useEffect(() => {
    const viewport = ref.current;
    const frameDocument = frameRef.current?.contentDocument;
    if (!inspect || !loaded || !viewport || !frameDocument) return;

    const measure = () => {
      const height = viewport.clientHeight;
      const picked: { element: Element, box: Element }[] = [];

      for (const element of frameDocument.querySelectorAll(TARGETS)) {
        if (picked.length === MAX_MARKS) break;

        const box = target(element);
        const rect = box.getBoundingClientRect();
        if (rect.width * scale < 8 || rect.height * scale < 8) continue;
        if (rect.top < 0 || rect.top * scale > height - 64) continue;
        if (picked.some((other) => other.box === box)) continue;

        picked.push({ element, box });
      }

      const labels = new Set<string>();

      setMarks(picked.map(({ element, box }) => {
        const rect = box.getBoundingClientRect();
        const nested = picked.some((other) => other.box !== box && other.box.contains(box));
        const label = describe(element);
        const repeat = nested && labels.has(label);
        labels.add(label);

        return { label, nested, repeat, top: rect.top * scale, left: rect.left * scale, width: rect.width * scale, height: rect.height * scale };
      }));
    };

    const frame = requestAnimationFrame(measure);
    const observer = new MutationObserver(measure);
    observer.observe(frameDocument.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['dir'] });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [inspect, loaded, scale, watch]);

  return (
    <div className={`${styles.window} ${scheme}`}>
      <div className={styles.bar}>
        <span className={styles.dot} />
        <span className={styles.dot} />
        <span className={styles.dot} />
      </div>
      <div ref={ref} className={styles.viewport}>
        {source && (
          <iframe
            ref={frameRef}
            src={source}
            title={t.livePreview.replace('{name}', t.items[name].title)}
            loading='lazy'
            data-size={canvas === MOBILE_WIDTH ? 'mobile' : 'desktop'}
            className={styles.canvas}
            style={{ width: canvas, transform: `scale(${scale})` }}
            onLoad={() => setLoaded(true)}
          />
        )}
        {inspect && marks.map((mark) => (
          <div key={`${mark.label}-${mark.top}-${mark.left}`} data-nested={mark.nested || undefined} className={styles.mark} style={{ top: mark.top, left: mark.left, width: mark.width, height: mark.height }}>
            {!mark.repeat && <span className={styles.markLabel}>{mark.label}</span>}
          </div>
        ))}
      </div>
    </div>
  );
};
