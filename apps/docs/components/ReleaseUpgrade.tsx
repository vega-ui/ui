'use client';

import { useId, useState } from 'react';
import {
  Heading,
  Label,
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
  Text,
} from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';
import type { Release } from '@/lib/release';
import { ReleaseCopy } from './ReleaseCopy';
import { useDictionary, useLocale } from './LocaleProvider';
import section from './ReleaseSection.module.css';
import styles from './ReleaseUpgrade.module.css';

export const ReleaseUpgrade = ({ release }: { release: Release }) => {
  const locale = useLocale();
  const t = useDictionary().release.upgrade;
  const id = useId();
  const [version, setVersion] = useState(release.comparisons[0]?.version);
  const format = new Intl.NumberFormat(locale, { signDisplay: 'exceptZero' });
  const plain = new Intl.NumberFormat(locale);
  const before = release.comparisons.find((entry) => entry.version === version);
  const now = release.snapshot;
  const instead = (current: number, previous: number) => t.instead.replace('{now}', plain.format(current)).replace('{before}', plain.format(previous));

  return (
    <section className={section.section} aria-labelledby={`${id}-title`}>
      <div className={section.header}>
        <Text textStyle='title-lg' className={`${section.eyebrow} ${section.reveal}`}>{t.eyebrow}</Text>
        <Heading textStyle='display' id={`${id}-title`} as='h2' className={`${styles.title} ${section.reveal}`}>{t.title}</Heading>
      </div>
      <ReleaseCopy text={t.text.replace('{count}', String(release.added.length))} className={section.reveal} />
      {before && (
        <div className={styles.compare}>
          <div className={styles.picker}>
            <Label data-text-style='title-sm' id={`${id}-compare`} className={styles.label}>{t.compare}</Label>
            <Select value={version} onChangeValue={(value) => setVersion(value as string)} className={styles.select}>
              <SelectCombobox aria-labelledby={`${id}-compare`}>
                <SelectValue />
                <SelectIcon><ChevronDownIcon /></SelectIcon>
              </SelectCombobox>
              <SelectListbox>
                {release.comparisons.map((entry) => (
                  <SelectOption key={entry.version} value={entry.version}>{t.version.replace('{version}', entry.version)}</SelectOption>
                ))}
              </SelectListbox>
            </Select>
          </div>
          <dl className={section.stats} aria-live='polite'>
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
