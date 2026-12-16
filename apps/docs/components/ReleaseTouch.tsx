'use client';

import { useId } from 'react';
import { Heading, Text } from '@vega-ui/react';
import { ArrowDownToLineIcon, FingerprintIcon, KeyboardIcon, MoveVerticalIcon, PointerIcon, Rows3Icon } from '@vega-ui/icons';
import { ReleaseCopy } from './ReleaseCopy';
import { ReleaseFacts } from './ReleaseFacts';
import { useDictionary } from './LocaleProvider';
import section from './ReleaseSection.module.css';

const FACT_ICONS = [Rows3Icon, ArrowDownToLineIcon, FingerprintIcon, KeyboardIcon, MoveVerticalIcon, PointerIcon];

export const ReleaseTouch = () => {
  const t = useDictionary().release.touch;
  const id = useId();

  return (
    <section className={section.section} data-tone='alt' aria-labelledby={`${id}-title`}>
      <div className={section.header}>
        <Text textStyle='title-lg' className={`${section.eyebrow} ${section.reveal}`}>{t.eyebrow}</Text>
        <Heading textStyle='display' id={`${id}-title`} as='h2' className={`${section.title} ${section.shimmer}`}>{t.title}</Heading>
      </div>
      <ReleaseCopy text={t.text} className={section.reveal} />
      <ReleaseFacts icons={FACT_ICONS} facts={t.facts} />
    </section>
  );
};
