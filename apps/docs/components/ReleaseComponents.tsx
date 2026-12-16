'use client';

import { useId, useRef, useState } from 'react';
import {
  Button,
  Heading,
  Icon,
  SnapScroller,
  SnapScrollerContent,
  Text,
  type SnapScrollerApiRef,
} from '@vega-ui/react';
import { ChevronLeft, ChevronRight, BellIcon, FilesIcon, ListTreeIcon, MenuIcon, NavigationIcon, PaletteIcon } from '@vega-ui/icons';
import { PREVIEWS } from './ComponentPreviews';
import { useDictionary, useLocale } from './LocaleProvider';
import { ReleaseFacts } from './ReleaseFacts';
import section from './ReleaseSection.module.css';
import styles from './ReleaseComponents.module.css';

const FACT_ICONS = [PaletteIcon, FilesIcon, MenuIcon, ListTreeIcon, NavigationIcon, BellIcon];

export interface HighlightCard {
  slug: string
  title: string
  summary: string
}

export const ReleaseComponents = ({ cards }: { cards: HighlightCard[] }) => {
  const locale = useLocale();
  const t = useDictionary().release.components;
  const id = useId();
  const api = useRef<SnapScrollerApiRef>(null);
  const [active, setActive] = useState(0);
  const shown = cards.filter((card) => PREVIEWS[card.slug]);
  const title = t.title[new Intl.PluralRules(locale).select(shown.length)] ?? t.title.other;

  return (
    <section className={`${section.section} ${styles.components}`} aria-labelledby={`${id}-title`}>
      <div className={section.header} data-align='start'>
        <Heading textStyle='display' id={`${id}-title`} as='h2' className={`${section.title} ${section.reveal}`} data-size='md'>{`${shown.length} ${title}`}</Heading>
        <Text textStyle='title-lg' className={`${styles.text} ${section.reveal}`}>{t.text}</Text>
      </div>
      <SnapScroller
        apiRef={api}
        tabIndex={0}
        aria-label={t.label}
        onScrollSnapChange={(_, index) => setActive(index)}
        className={styles.scroller}
      >
        {shown.map((card, index) => (
          <SnapScrollerContent key={card.slug} index={index} className={styles.card}>
            <div className={styles.specimen}>{PREVIEWS[card.slug].node}</div>
            <div data-text-style='label-lg' className={styles.caption}>
              <Heading as='h3' className={styles.name}>{`${card.title}.`}</Heading>
              {` ${card.summary}`}
            </div>
          </SnapScrollerContent>
        ))}
      </SnapScroller>
      <div className={styles.controls}>
        <Text textStyle='body' className={styles.position}>{t.position.replace('{current}', String(active + 1)).replace('{total}', String(shown.length))}</Text>
        <div className={styles.arrows}>
          <Button square size='md' variant='secondary' appearance='ghost' aria-label={t.previous} disabled={active === 0} onClick={() => api.current?.prev()} className={styles.arrow}>
            <Icon><ChevronLeft /></Icon>
          </Button>
          <Button square size='md' variant='secondary' appearance='ghost' aria-label={t.next} disabled={active === shown.length - 1} onClick={() => api.current?.next()} className={styles.arrow}>
            <Icon><ChevronRight /></Icon>
          </Button>
        </div>
      </div>
      <ReleaseFacts icons={FACT_ICONS} title={t.families} facts={t.groups} />
    </section>
  );
};
