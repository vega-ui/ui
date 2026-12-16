'use client';

import { useId, type CSSProperties } from 'react';
import { Heading, Text } from '@vega-ui/react';
import { BoxesIcon, Grid3x3Icon, ListChecksIcon, MoveHorizontalIcon, MoveIcon, NetworkIcon } from '@vega-ui/icons';
import type { Release } from '@/lib/release';
import { ReleaseBench } from './ReleaseBench';
import { ReleaseCopy } from './ReleaseCopy';
import { ReleaseFacts } from './ReleaseFacts';
import { useDictionary, useLocale } from './LocaleProvider';
import charts from './ReleaseBench.module.css';
import section from './ReleaseSection.module.css';
import styles from './ReleaseSpeed.module.css';

const FACT_ICONS = [Grid3x3Icon, BoxesIcon, ListChecksIcon, MoveHorizontalIcon, MoveIcon, NetworkIcon];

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
        <div className={`${charts.panel} ${section.reveal}`}>
          <Heading textStyle='heading' as='h3' className={charts.subtitle}>{t.grid.replace('{cells}', cells)}</Heading>
          <Text textStyle='body-sm' className={charts.key}>
            <span data-series='now'>{t.now}</span>
            <span data-series='saved'>{t.bench.saved}</span>
          </Text>
          <ol className={charts.list}>
            {speed.grid.map((metric) => (
              <li key={metric.key} className={charts.row} style={{ '--share': (metric.now / metric.before).toFixed(4) } as CSSProperties}>
                <span className={charts.rowLabel}>
                  <span data-text-style='label-lg'>{t.metrics[metric.key]}</span>
                  <span data-text-style='caption' className={charts.muted}>
                    {`${format.format(metric.before)} → ${format.format(metric.now)} ${t.milliseconds}`}
                  </span>
                </span>
                <span className={charts.track} aria-hidden='true'>
                  <span className={charts.bar} data-series='now' />
                  <span className={charts.saved} />
                </span>
                <span data-text-style='title' className={charts.rowValue}>{`${format.format(metric.before / metric.now)}×`}</span>
              </li>
            ))}
          </ol>
          <Text textStyle='caption' className={charts.note}>{t.note.replace('{cells}', cells)}</Text>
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
      <ReleaseFacts icons={FACT_ICONS} facts={t.facts} />
    </section>
  );
};
