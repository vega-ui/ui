'use client';

import { useId, type CSSProperties } from 'react';
import { Heading, Icon, Text } from '@vega-ui/react';
import { Boxes, Braces, FlaskConical } from '@vega-ui/icons';
import { ReleaseCopy } from './ReleaseCopy';
import { useDictionary, useLocale } from './LocaleProvider';
import section from './ReleaseSection.module.css';
import styles from './ReleaseCore.module.css';

const STAGES = ['event', 'normalize', 'step', 'actions', 'output'];
const ICONS = [Braces, FlaskConical, Boxes];

interface ReleaseCoreProps {
  entries: number
  widgets: number
  dependencies: number
  tests: number
}

export const ReleaseCore = ({ entries, widgets, dependencies, tests }: ReleaseCoreProps) => {
  const locale = useLocale();
  const t = useDictionary().release.core;
  const id = useId();
  const format = new Intl.NumberFormat(locale);
  const stats = [
    { value: widgets, label: t.widgets },
    { value: dependencies, label: t.dependencies },
    { value: format.format(tests), label: t.tests },
  ];

  return (
    <section className={section.section} aria-labelledby={`${id}-title`}>
      <div className={styles.chip} aria-hidden='true'>
        <div className={styles.die}>
          <span data-text-style='heading-sm' className={styles.package}>@vega-ui/core</span>
        </div>
      </div>
      <ol className={styles.pipeline} aria-label='@vega-ui/core'>
        {STAGES.map((stage, index) => (
          <li data-text-style='body' key={stage} className={styles.stage} style={{ '--index': index } as CSSProperties}>
            <code>{stage}</code>
          </li>
        ))}
      </ol>
      <div className={section.header}>
        <Text textStyle='title-lg' className={`${section.eyebrow} ${section.reveal}`}>{t.eyebrow}</Text>
        <Heading textStyle='display' id={`${id}-title`} as='h2' className={`${section.title} ${section.shimmer}`}>{t.title}</Heading>
      </div>
      <ReleaseCopy text={t.text} className={section.reveal} />
      <div className={styles.features}>
        {t.features.map((feature, index) => {
          const Glyph = ICONS[index];

          return (
            <div key={feature.title} className={`${styles.feature} ${section.reveal}`}>
              <Icon size='lg' className={styles.glyph}><Glyph /></Icon>
              <Heading textStyle='title-sm' as='h3' className={styles.name}>{feature.title}</Heading>
              <Text textStyle='label' className={styles.text}>{feature.text.replace('{tests}', format.format(tests)).replace('{entries}', format.format(entries))}</Text>
            </div>
          );
        })}
      </div>
      <dl className={section.stats}>
        {stats.map((stat) => (
          <div key={stat.label} className={`${section.stat} ${section.reveal}`}>
            <dt data-text-style='label' className={section.caption}>{stat.label}</dt>
            <dd data-text-style='display' className={section.value}>{stat.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
