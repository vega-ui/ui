'use client';

import { useId, type CSSProperties } from 'react';
import { Heading, Icon, Text, VisuallyHidden } from '@vega-ui/react';
import { Package } from '@vega-ui/icons';
import { ReleaseCopy } from './ReleaseCopy';
import { useDictionary } from './LocaleProvider';
import section from './ReleaseSection.module.css';
import styles from './ReleasePlatform.module.css';

interface ReleasePlatformProps {
  version: string
  previous: string | null
  dependencies: { before: number | null, now: number }
  core: number
}

export const ReleasePlatform = ({ version, previous, dependencies, core }: ReleasePlatformProps) => {
  const t = useDictionary().release.platform;
  const id = useId();
  const { before, now } = dependencies;
  if (before === null || !previous) return null;

  const digits = Array.from({ length: before - now + 1 }, (_, index) => before - index);
  const summary = t.summary.replace('{before}', String(before)).replace('{previous}', previous).replace('{now}', String(now));

  return (
    <section className={styles.platform} aria-labelledby={`${id}-title`}>
      <div className={styles.track}>
        <div className={styles.stage}>
          <div className={styles.heading}>
            <Text textStyle='title-lg' className={section.eyebrow}>{t.eyebrow}</Text>
            <Heading textStyle='display' id={`${id}-title`} as='h2' className={section.title}>{t.title}</Heading>
          </div>
          <p data-text-style='title-lg' className={styles.versions} aria-hidden='true'>
            <span data-version='before'>{`Vega UI ${previous}`}</span>
            <span data-version='after'>{`Vega UI ${version}`}</span>
          </p>
          <div className={styles.count} aria-hidden='true'>
            <span className={styles.total}>{`${before} → ${now}`}</span>
            <span className={styles.digits}>
              {digits.map((digit, index) => (
                <span key={digit} className={styles.digit} style={{ '--step': index } as CSSProperties}>{digit}</span>
              ))}
            </span>
          </div>
          <Text textStyle='title-sm' className={styles.label}>
            {t.label}
            <sup>1</sup>
          </Text>
          <VisuallyHidden>{summary}</VisuallyHidden>
          <ul className={styles.packages} aria-hidden='true'>
            {digits.slice(1).map((digit, index) => (
              <li key={digit} className={styles.package} style={{ '--step': index } as CSSProperties}>
                <Icon size='lg'><Package /></Icon>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className={`${section.section} ${styles.after}`}>
        <ReleaseCopy text={t.text} className={section.reveal} />
        <div className={styles.spec}>
          <dl className={styles.figures}>
            <div className={styles.figure}>
              <dt data-text-style='label' className={section.caption}>{t.dependencies}</dt>
              <dd data-text-style='display' className={section.value}>{now}</dd>
            </div>
            <div className={styles.figure}>
              <dt data-text-style='label' className={section.caption}>{t.core}</dt>
              <dd data-text-style='display' className={section.value}>{core}</dd>
            </div>
          </dl>
          <dl className={styles.rows}>
            {t.rows.map((row) => (
              <div key={row.title} className={`${styles.row} ${section.lit}`}>
                <dt>{row.title}</dt>
                <dd>{row.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
};
