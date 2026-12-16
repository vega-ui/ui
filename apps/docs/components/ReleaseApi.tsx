'use client';

import { useId } from 'react';
import { Heading, Text } from '@vega-ui/react';
import type { Release } from '@/lib/release';
import { useDictionary, useLocale } from './LocaleProvider';
import section from './ReleaseSection.module.css';
import styles from './ReleaseApi.module.css';

const ENGINES = 3;

export interface ReleaseDiff {
  key: 'submit' | 'dialog' | 'checkbox'
  before: string
  after: string
}

interface ReleaseApiProps {
  release: Release
  previous: string
  diffs: ReleaseDiff[]
}

export const ReleaseApi = ({ release, previous, diffs }: ReleaseApiProps) => {
  const locale = useLocale();
  const t = useDictionary().release.api;
  const id = useId();
  const format = new Intl.NumberFormat(locale);
  const figures = [
    {
      value: String(release.dependencies.now),
      label: t.dependencies,
      text: t.dependenciesText.replace('{before}', String(release.dependencies.before)).replace('{previous}', previous),
    },
    { value: format.format(release.gzip), unit: t.kilobytes, label: t.gzip },
    { value: format.format(release.browserTests), label: t.tests },
    { value: String(ENGINES), label: t.engines },
  ];

  return (
    <section className={section.section} aria-labelledby={`${id}-title`}>
      <div className={`${styles.panel} ${section.expand}`}>
        <div className={styles.head}>
          <Heading textStyle='display' id={`${id}-title`} as='h2' className={section.title} data-size='md'>{t.title}</Heading>
          <Text textStyle='title-sm' className={styles.lead}>{t.text.replace('{previous}', previous)}</Text>
        </div>
        <div className={styles.bento}>
          {diffs.map((diff) => (
            <article key={diff.key} className={`${styles.card} ${styles.diff} ${section.reveal}`}>
              <Heading textStyle='title-lg' as='h3' className={styles.name}>{t.diffs[diff.key]}</Heading>
              <div className={styles.side} data-side='before'>
                <span data-text-style='caption' className={styles.version}>{previous}</span>
                <div className={styles.code} dangerouslySetInnerHTML={{ __html: diff.before }} />
              </div>
              <div className={styles.side} data-side='after'>
                <span data-text-style='caption' className={styles.version}>{release.version}</span>
                <div className={styles.code} dangerouslySetInnerHTML={{ __html: diff.after }} />
              </div>
            </article>
          ))}
          {figures.map((figure) => (
            <dl key={figure.label} className={`${styles.card} ${styles.figure} ${section.reveal}`}>
              <div className={section.stat}>
                <dt data-text-style='label' className={section.caption}>{figure.label}</dt>
                <dd data-text-style='display' className={section.value}>
                  {figure.value}
                  {figure.unit && <span className={section.unit}>{` ${figure.unit}`}</span>}
                </dd>
                {figure.text && <dd data-text-style='body-sm' className={styles.note}>{figure.text}</dd>}
              </div>
            </dl>
          ))}
        </div>
      </div>
    </section>
  );
};
