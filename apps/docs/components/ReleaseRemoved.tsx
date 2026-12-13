'use client';

import { useId } from 'react';
import { Heading, Text } from '@vega-ui/react';
import { ReleaseCopy } from './ReleaseCopy';
import { useDictionary, useLocale } from './LocaleProvider';
import section from './ReleaseSection.module.css';
import styles from './ReleaseRemoved.module.css';

const REMOVED = [
  { before: 'floating-ui', now: 'CSS anchor positioning' },
  { before: '<IconButton>', now: '<Button square>' },
  { before: 'error', now: 'aria-invalid, :user-invalid' },
  { before: 'dismissible, closable, clickEnabled', now: 'closedBy' },
  { before: 'shadowed', now: 'box-shadow' },
  { before: 'overlay, blurred', now: '::backdrop' },
  { before: 'fullWidth, fullHeight', now: 'width: 100%' },
  { before: '<TooltipArrow>', now: '—' },
  { before: '<AlertMain>, <AlertTitle>', now: '<AlertContent>, <Text>' },
  { before: '<CalendarBase>', now: '<Calendar>' },
  { before: '<DataGridPicker>, <DataGridSelectable>', now: '<Grid>' },
  { before: '<PaginationListItem>, <PaginationText>', now: '<PaginationLink>' },
  { before: 'data-open', now: 'aria-expanded' },
  { before: '--text-font-size-*', now: '--text-<style>-font-size' },
  { before: 'precision', now: 'maximumFractionDigits' },
  { before: 'inRange, safeSetPointerCapture, BiMap', now: '—' },
];

export const ReleaseRemoved = ({ count }: { count: number }) => {
  const locale = useLocale();
  const t = useDictionary().release.removed;
  const id = useId();

  return (
    <section className={section.section} aria-labelledby={`${id}-title`}>
      <div className={section.header}>
        <Text textStyle='title-lg' className={`${section.eyebrow} ${section.reveal}`}>{t.eyebrow}</Text>
        <Heading textStyle='display' id={`${id}-title`} as='h2' className={`${section.title} ${section.reveal}`}>{t.title}</Heading>
      </div>
      <dl className={section.stats}>
        <div className={`${section.stat} ${section.reveal}`}>
          <dt data-text-style='label' className={section.caption}>{t.count}</dt>
          <dd data-text-style='display' className={section.value}>{new Intl.NumberFormat(locale).format(count)}</dd>
        </div>
      </dl>
      <ReleaseCopy text={t.text} className={section.reveal} />
      <table data-text-style='body-lg' className={styles.table}>
        <thead>
          <tr>
            <th scope='col'>{t.before}</th>
            <th scope='col'>{t.now}</th>
          </tr>
        </thead>
        <tbody>
          {REMOVED.map((row) => (
            <tr key={row.before} className={styles.row}>
              <td><s className={styles.before}>{row.before}</s></td>
              <td className={styles.now}>{row.now === '—' ? t.nothing : row.now}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Text textStyle='body' className={`${styles.more} ${section.reveal}`}>{t.more}</Text>
    </section>
  );
};
