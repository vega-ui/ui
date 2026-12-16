'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import NextLink from 'next/link';
import {
  Button,
  Heading,
  Icon,
  PageControl,
  PageControlProgress,
  SnapScroller,
  SnapScrollerContent,
  type SnapScrollerApiRef,
} from '@vega-ui/react';
import { ChevronRight, Pause, Play } from '@vega-ui/icons';
import { ENGINE_NAMES } from './ReleaseBench';
import { AccessScene, DirectionScene, LookScene, ThemeScene } from './ReleaseScenes';
import type { HighlightCard } from './ReleaseComponents';
import { localize } from '@/lib/i18n';
import type { Release } from '@/lib/release';
import { useDictionary, useLocale } from './LocaleProvider';
import section from './ReleaseSection.module.css';
import styles from './ReleaseHighlights.module.css';

const DURATION = 6000;
const DATE = new Date('2026-10-23');
const CALENDARS = [
  { locale: 'he-IL', calendar: 'hebrew', dir: 'rtl' },
  { locale: 'ja-JP', calendar: 'japanese', dir: 'ltr' },
  { locale: 'fa-IR', calendar: 'persian', dir: 'rtl' },
];
const STAGES = ['event', 'normalize', 'step', 'actions', 'output'];

interface ReleaseHighlightsProps {
  release: Release
  cards: HighlightCard[]
  code: string
}

export const ReleaseHighlights = ({ release, cards, code }: ReleaseHighlightsProps) => {
  const locale = useLocale();
  const t = useDictionary().release.highlights;
  const id = useId();
  const api = useRef<SnapScrollerApiRef>(null);
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const format = new Intl.NumberFormat(locale);
  const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 });
  const factor = new Intl.NumberFormat(locale, { maximumSignificantDigits: 2 });

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;

      setPaused(false);
      observer.disconnect();
    }, { threshold: 0.5 });
    if (root.current) observer.observe(root.current);

    return () => observer.disconnect();
  }, []);

  const slides: { key: string, caption: string, visual: ReactNode }[] = [
    {
      key: 'dependencies',
      caption: t.dependencies,
      visual: (
        <div className={styles.zero}>
          <span className={styles.digit}>{release.dependencies.now}</span>
          <span data-text-style='title-lg' className={styles.label}>{t.dependenciesLabel}</span>
        </div>
      ),
    },
    {
      key: 'components',
      caption: t.components.replace('{count}', String(cards.length)),
      visual: <ThemeScene />,
    },
    {
      key: 'speed',
      caption: t.speed
        .replace('{count}', format.format(release.bench.interactions))
        .replace('{renders}', percent.format(1 - release.bench.renders.after / release.bench.renders.before)),
      visual: (
        <dl className={styles.engines}>
          {release.bench.engines.map((entry) => (
            <div key={entry.engine} className={styles.zero}>
              <dt data-text-style='title-lg' className={styles.label}>{ENGINE_NAMES[entry.engine]}</dt>
              <dd className={styles.digit} data-size='sm'>{`${factor.format(entry.speedUp)}×`}</dd>
            </div>
          ))}
        </dl>
      ),
    },
    {
      key: 'core',
      caption: t.core.replace('{widgets}', String(release.widgets)).replace('{tests}', format.format(release.widgetTests)),
      visual: (
        <ol className={styles.pipeline} aria-label='@vega-ui/core'>
          {STAGES.map((stage) => <li key={stage}><code>{stage}</code></li>)}
        </ol>
      ),
    },
    {
      key: 'access',
      caption: t.access,
      visual: <AccessScene />,
    },
    {
      key: 'direction',
      caption: t.direction,
      visual: <DirectionScene />,
    },
    {
      key: 'calendars',
      caption: t.calendars,
      visual: (
        <ul data-text-style='display' className={styles.dates}>
          {CALENDARS.map((entry) => (
            <li key={entry.locale} lang={entry.locale} dir={entry.dir} suppressHydrationWarning>
              {new Intl.DateTimeFormat(entry.locale, { calendar: entry.calendar, dateStyle: 'long', timeZone: 'UTC' }).format(DATE)}
            </li>
          ))}
        </ul>
      ),
    },
    {
      key: 'look',
      caption: t.look,
      visual: <LookScene />,
    },
    {
      key: 'api',
      caption: t.api,
      visual: <div data-text-style='body-lg' className={styles.code} dangerouslySetInnerHTML={{ __html: code }} />,
    },
  ];

  const go = (index: number) => api.current?.scrollToElementByKey(index);

  return (
    <section ref={root} className={section.section} data-tone='alt' aria-labelledby={`${id}-title`}>
      <div className={styles.head}>
        <Heading textStyle='display' id={`${id}-title`} as='h2' className={section.title} data-size='md'>{t.title}</Heading>
        <NextLink data-text-style='body' href={localize(locale, release.changelog ? `/changelog/#${release.changelog}` : '/changelog/')} className={styles.link}>
          {t.changes}
          <Icon size='sm'><ChevronRight /></Icon>
        </NextLink>
      </div>
      <SnapScroller
        apiRef={api}
        aria-label={t.label}
        onScrollSnapChange={(_, index) => setActive(index)}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }}
        className={styles.scroller}
      >
        {slides.map((slide, index) => (
          <SnapScrollerContent key={slide.key} index={index} className={styles.slide} aria-label={t.slide.replace('{current}', String(index + 1))}>
            <p data-text-style='heading-sm' className={styles.caption}>
              {slide.caption.split(/(?<=\.) /).map((sentence) => <span key={sentence} className={styles.sentence}>{sentence}</span>)}
            </p>
            <div className={styles.visual}>{slide.visual}</div>
          </SnapScrollerContent>
        ))}
      </SnapScroller>
      <div className={styles.controls} data-paused={paused || hovered || focused || undefined}>
        <div className={styles.dots}>
          <PageControl active={active} onChangeActive={go} aria-label={t.label}>
            {slides.map((slide, index) => (
              <PageControlProgress
                key={slide.key}
                index={index}
                duration={DURATION}
                aria-label={t.slide.replace('{current}', String(index + 1))}
                onAnimationEnd={() => go(index === slides.length - 1 ? 0 : index + 1)}
              />
            ))}
          </PageControl>
        </div>
        <Button square size='md' variant='secondary' appearance='ghost' aria-label={paused ? t.play : t.pause} onClick={() => setPaused(!paused)} className={styles.play}>
          <Icon>{paused ? <Play strokeWidth={2.5} /> : <Pause strokeWidth={2.5} />}</Icon>
        </Button>
      </div>
    </section>
  );
};
