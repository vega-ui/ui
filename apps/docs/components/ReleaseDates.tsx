'use client';

import { useId } from 'react';
import { Heading, Text } from '@vega-ui/react';
import { PREVIEWS } from './ComponentPreviews';
import { ReleaseCopy } from './ReleaseCopy';
import { ReleaseFacts } from './ReleaseFacts';
import { useDictionary } from './LocaleProvider';
import section from './ReleaseSection.module.css';
import styles from './ReleaseDates.module.css';

const FIELDS = [
  { slug: 'date-field', native: 'date' },
  { slug: 'time-field', native: 'time' },
  { slug: 'date-time-field', native: 'datetime-local' },
  { slug: 'month-field', native: 'month' },
  { slug: 'date-range-field', native: null },
];

export const ReleaseDates = () => {
  const t = useDictionary().release.dates;
  const id = useId();

  return (
    <section className={section.section} aria-labelledby={`${id}-title`}>
      <div className={section.header}>
        <Text textStyle='title-lg' className={`${section.eyebrow} ${section.reveal}`}>{t.eyebrow}</Text>
        <Heading textStyle='display' id={`${id}-title`} as='h2' className={`${section.title} ${section.reveal}`}>{t.title}</Heading>
      </div>
      <div className={section.device}>
        <ul className={`${section.screen} ${styles.screen}`}>
          {FIELDS.filter((field) => PREVIEWS[field.slug]).map((field) => (
            <li key={field.slug} className={styles.field}>
              {PREVIEWS[field.slug].node}
              <code data-text-style='caption' className={styles.native}>{field.native ? `<input type="${field.native}">` : t.range}</code>
            </li>
          ))}
        </ul>
      </div>
      <ReleaseCopy text={t.text} className={section.reveal} />
      <ReleaseFacts facts={t.facts} />
    </section>
  );
};
