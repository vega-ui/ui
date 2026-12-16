'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { Heading, Kbd, Text } from '@vega-ui/react';
import { AccessibilityIcon, BellRingIcon, ContrastIcon, FocusIcon, MegaphoneIcon, MessageSquareIcon } from '@vega-ui/icons';
import { PREVIEWS } from './ComponentPreviews';
import { ReleaseCopy } from './ReleaseCopy';
import { ReleaseFacts } from './ReleaseFacts';
import { useDictionary } from './LocaleProvider';
import section from './ReleaseSection.module.css';
import styles from './ReleaseAccess.module.css';

const FACT_ICONS = [MegaphoneIcon, MessageSquareIcon, BellRingIcon, AccessibilityIcon, FocusIcon, ContrastIcon];

const KEY_NAMES: Record<string, string> = { ArrowDown: '↓', ArrowUp: '↑', ArrowRight: '→', ArrowLeft: '←', ' ': 'Space' };

export const ReleaseAccess = ({ keys, count }: { keys: string[], count: number }) => {
  const t = useDictionary().release.access;
  const id = useId();
  const [pressed, setPressed] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    clearTimeout(timer.current);
    setPressed(KEY_NAMES[event.key] ?? event.key);
    timer.current = setTimeout(() => setPressed(null), 600);
  };

  return (
    <section className={section.section} aria-labelledby={`${id}-title`}>
      <div className={section.header}>
        <Text textStyle='title-lg' className={`${section.eyebrow} ${section.reveal}`}>{t.eyebrow}</Text>
        <Heading textStyle='display' id={`${id}-title`} as='h2' className={`${section.title} ${section.reveal}`}>{t.title}</Heading>
      </div>
      <div className={section.device}>
        <div className={`${section.screen} ${styles.screen}`}>
          <div className={styles.demo} onKeyDownCapture={onKeyDown}>
            {PREVIEWS.tree?.node}
          </div>
          <ul className={styles.keys} aria-label={t.keys}>
            {keys.map((key) => (
              <li key={key} data-pressed={pressed === key || undefined} className={styles.key}>
                <Kbd>{key}</Kbd>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className={section.split}>
        <dl className={styles.count}>
          <div className={section.stat}>
            <dt data-text-style='label' className={section.caption}>{t.count}</dt>
            <dd data-text-style='display' className={section.value}>{count}</dd>
          </div>
        </dl>
        <ReleaseCopy text={t.text} />
      </div>
      <ReleaseFacts icons={FACT_ICONS} title={t.heard} facts={t.facts} />
    </section>
  );
};
