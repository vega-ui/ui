'use client';

import { useId, useState } from 'react';
import {
  Heading,
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  SegmentedControlItemInput,
  Text,
} from '@vega-ui/react';
import { AlignLeftIcon, ArrowLeftRightIcon, CalendarDaysIcon, FlipHorizontal2Icon, HandIcon, KeyboardIcon } from '@vega-ui/icons';
import { PREVIEWS } from './ComponentPreviews';
import { ReleaseCopy } from './ReleaseCopy';
import { ReleaseFacts } from './ReleaseFacts';
import { useDictionary } from './LocaleProvider';
import section from './ReleaseSection.module.css';
import styles from './ReleaseDirection.module.css';

const FACT_ICONS = [KeyboardIcon, ArrowLeftRightIcon, FlipHorizontal2Icon, AlignLeftIcon, HandIcon, CalendarDaysIcon];

const SCENE = ['slider', 'pagination', 'breadcrumb', 'avatar-stack', 'segmented-control', 'page-control'];

export const ReleaseDirection = () => {
  const t = useDictionary().release.direction;
  const id = useId();
  const [dir, setDir] = useState('rtl');

  return (
    <section className={section.section} aria-labelledby={`${id}-title`}>
      <div className={section.header}>
        <Text textStyle='title-lg' className={`${section.eyebrow} ${section.reveal}`}>{t.eyebrow}</Text>
        <Heading textStyle='display' id={`${id}-title`} as='h2' className={`${section.title} ${section.reveal}`}>{t.title}</Heading>
      </div>
      <div className={section.device}>
        <div role='group' aria-label={t.scene} dir={dir} className={`${section.screen} ${styles.screen}`}>
          {SCENE.filter((slug) => PREVIEWS[slug]).map((slug) => (
            <div key={slug} className={styles.cell}>{PREVIEWS[slug].node}</div>
          ))}
        </div>
      </div>
      <SegmentedControl
        size='md'
        variant='secondary'
        name={`${id}-direction`}
        aria-label={t.label}
        value={dir}
        onChangeValue={setDir}
      >
        <SegmentedControlItem value='ltr'>
          <SegmentedControlItemInput />
          {t.ltr}
        </SegmentedControlItem>
        <SegmentedControlItem value='rtl'>
          <SegmentedControlItemInput />
          {t.rtl}
        </SegmentedControlItem>
        <SegmentedControlIndicator />
      </SegmentedControl>
      <ReleaseCopy text={t.text} className={section.reveal} />
      <ReleaseFacts icons={FACT_ICONS} facts={t.facts} />
    </section>
  );
};
