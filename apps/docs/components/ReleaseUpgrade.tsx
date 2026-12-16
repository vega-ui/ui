'use client';

import { useId } from 'react';
import { Heading, Text } from '@vega-ui/react';
import type { Release } from '@/lib/release';
import { ReleaseCopy } from './ReleaseCopy';
import { useDictionary, useLocale } from './LocaleProvider';
import section from './ReleaseSection.module.css';
import styles from './ReleaseUpgrade.module.css';

export const ReleaseUpgrade = ({ release, previous }: { release: Release, previous: string | null }) => {
  const locale = useLocale();
  const t = useDictionary().release.upgrade;
  const id = useId();
  const format = new Intl.NumberFormat(locale, { signDisplay: 'exceptZero' });
  const plain = new Intl.NumberFormat(locale);
  const before = release.baseline;
  const now = release.snapshot;
  const instead = (current: number, previous: number) => t.instead.replace('{now}', plain.format(current)).replace('{before}', plain.format(previous));

  return (
    <section className={section.section} aria-labelledby={`${id}-title`}>
      <div className={section.header}>
        <Text textStyle='title-lg' className={`${section.eyebrow} ${section.reveal}`}>{t.eyebrow}</Text>
        <Heading textStyle='display' id={`${id}-title`} as='h2' className={`${styles.title} ${section.reveal}`}>{t.title}</Heading>
      </div>
      <ReleaseCopy text={t.text.replace('{count}', String(release.added.length))} className={section.reveal} />
      {before && previous && (
        <div className={styles.compare}>
          <Text textStyle='title-sm' id={`${id}-compare`}>{t.compare.replace('{version}', previous)}</Text>
          <dl className={section.stats} aria-labelledby={`${id}-compare`}>
            <div className={section.stat}>
              <dt data-text-style='label' className={section.statEyebrow}>{t.components}</dt>
              <dd data-text-style='display' className={section.value}>{format.format(now.components - before.components)}</dd>
              <dd data-text-style='label' className={section.caption}>{instead(now.components, before.components)}</dd>
            </div>
            <div className={section.stat}>
              <dt data-text-style='label' className={section.statEyebrow}>{t.dependencies}</dt>
              <dd data-text-style='display' className={section.value}>{now.dependencies}</dd>
              <dd data-text-style='label' className={section.caption}>{t.was.replace('{before}', String(before.dependencies))}</dd>
            </div>
            <div className={section.stat}>
              <dt data-text-style='label' className={section.statEyebrow}>{t.tests}</dt>
              <dd data-text-style='display' className={section.value}>{format.format(now.tests - before.tests)}</dd>
              <dd data-text-style='label' className={section.caption}>{instead(now.tests, before.tests)}</dd>
            </div>
          </dl>
        </div>
      )}
    </section>
  );
};
