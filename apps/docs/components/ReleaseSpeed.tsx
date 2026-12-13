'use client';

import { useId, type CSSProperties } from 'react';
import { Heading, Text } from '@vega-ui/react';
import type { Release } from '@/lib/release';
import { ReleaseBench } from './ReleaseBench';
import { ReleaseCopy } from './ReleaseCopy';
import { ReleaseFacts } from './ReleaseFacts';
import { useDictionary, useLocale } from './LocaleProvider';
import section from './ReleaseSection.module.css';
import styles from './ReleaseSpeed.module.css';

export const ReleaseSpeed = ({ speed, bench }: { speed: Release['speed'], bench: Release['bench'] }) => {
  const locale = useLocale();
  const t = useDictionary().release.speed;
  const id = useId();
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const cells = format.format(speed.cells);

  return (
    <section className={section.section} data-tone='alt' aria-labelledby={`${id}-title`}>
      <div className={section.header}>
        <Text textStyle='title-lg' className={`${section.eyebrow} ${section.reveal}`}>{t.eyebrow}</Text>
        <Heading textStyle='display' id={`${id}-title`} as='h2' className={`${section.title} ${section.shimmer}`}>{t.title}</Heading>
      </div>
      <ReleaseCopy text={t.text.replace('{cells}', cells)} className={section.reveal} />
      {speed.grid.length > 0 && (
        <div className={`${styles.chart} ${section.reveal}`}>
          <Text textStyle='body-sm' className={styles.legend}>
            <span data-series='before'>{t.before}</span>
            <span data-series='now'>{t.now}</span>
          </Text>
          <dl className={styles.rows}>
            {speed.grid.map((metric) => (
              <div key={metric.key} className={styles.row}>
                <dt data-text-style='title' className={styles.metric}>
                  {t.metrics[metric.key]}
                  <span data-text-style='body-sm' className={styles.factor}>{t.factor.replace('{factor}', format.format(metric.before / metric.now))}</span>
                </dt>
                <dd className={styles.bars}>
                  <span data-text-style='label' className={styles.bar} data-series='before' style={{ '--share': 1 } as CSSProperties}>
                    {`${format.format(metric.before)} ${t.milliseconds}`}
                  </span>
                  <span data-text-style='label' className={styles.bar} data-series='now' style={{ '--share': metric.now / metric.before } as CSSProperties}>
                    {`${format.format(metric.now)} ${t.milliseconds}`}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
          <Text textStyle='caption' className={styles.note}>{t.note.replace('{cells}', cells)}</Text>
        </div>
      )}
      {speed.selection && (
        <dl className={section.stats}>
          <div className={`${section.stat} ${section.reveal}`}>
            <dt data-text-style='label' className={section.caption}>{t.selection.replace('{options}', format.format(speed.selection.options))}</dt>
            <dd data-text-style='display' className={section.value}>
              <s className={styles.was}>{`${format.format(speed.selection.before)} ${t.seconds}`}</s>
              {` → ${t.instant}`}
            </dd>
          </div>
        </dl>
      )}
      <ReleaseBench bench={bench} />
      <ReleaseFacts facts={t.facts} />
    </section>
  );
};
