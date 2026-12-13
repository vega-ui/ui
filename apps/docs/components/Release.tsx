'use client';

import NextLink from 'next/link';
import { Button, Heading, Text } from '@vega-ui/react';
import { CopyButton } from './CodeBlock';
import { ReleaseAccess } from './ReleaseAccess';
import { ReleaseApi, type ReleaseDiff } from './ReleaseApi';
import { ReleaseChanges, type ReleaseChange } from './ReleaseChanges';
import { ReleaseComponents, type HighlightCard } from './ReleaseComponents';
import { ReleaseCore } from './ReleaseCore';
import { ReleaseDates } from './ReleaseDates';
import { ReleaseDirection } from './ReleaseDirection';
import { ReleaseFinale } from './ReleaseFinale';
import { ReleaseForms } from './ReleaseForms';
import { ReleaseHighlights } from './ReleaseHighlights';
import { ReleaseLook } from './ReleaseLook';
import { ReleaseNative } from './ReleaseNative';
import { ReleaseOverlays } from './ReleaseOverlays';
import { ReleaseParts } from './ReleaseParts';
import { ReleasePlatform } from './ReleasePlatform';
import { ReleaseRemoved } from './ReleaseRemoved';
import { ReleaseSpeed } from './ReleaseSpeed';
import { ReleaseUpgrade } from './ReleaseUpgrade';
import { ReleaseTouch } from './ReleaseTouch';
import { ReleaseWorld } from './ReleaseWorld';
import { localize } from '@/lib/i18n';
import type { Release as ReleaseData } from '@/lib/release';
import { useDictionary, useLocale } from './LocaleProvider';
import styles from './Release.module.css';

interface ReleaseProps {
  release: ReleaseData
  cards: HighlightCard[]
  keys: string[]
  diffs: ReleaseDiff[]
  changes: ReleaseChange[]
  templates: number
}

export const Release = ({ release, cards, keys, diffs, changes, templates }: ReleaseProps) => {
  const locale = useLocale();
  const t = useDictionary().release;
  const major = release.version.split('.')[0];
  const install = `pnpm add @vega-ui/react@${major}`;
  const previous = release.previous?.split('.').slice(0, 2).join('.') ?? null;

  return (
    <main id='content' tabIndex={-1} className={`dark ${styles.main}`}>
      <section className={styles.hero} aria-labelledby='release-title'>
        <div className={styles.stage}>
          <span className={styles.chrome} aria-hidden='true'>{release.version}</span>
        </div>
        <div className={styles.bar}>
          <div className={styles.name}>
            <Heading textStyle='heading-sm' id='release-title' as='h1' className={styles.eyebrow}>{t.hero.eyebrow}</Heading>
            <Text textStyle='display' className={styles.tagline}>{t.hero.tagline}</Text>
          </div>
          <div className={styles.offer}>
            <code>{install}</code>
            <CopyButton code={install} />
            <Button asChild size='sm' className={styles.pill}>
              <NextLink href={localize(locale, '/docs/getting-started/')}>{t.hero.start}</NextLink>
            </Button>
          </div>
        </div>
      </section>
      <nav aria-label={t.nav.label} className={styles.nav}>
        <div className={styles.navBar}>
          <span data-text-style='title-sm' className={styles.navTitle}>{t.nav.label}</span>
          <div className={styles.navActions}>
            <Button asChild size='sm' variant='secondary' appearance='transparent' className={styles.pill}>
              <a href='#changes'>{t.nav.changes}</a>
            </Button>
            <Button asChild size='sm' className={styles.pill}>
              <NextLink href={localize(locale, '/docs/getting-started/')}>{t.nav.start}</NextLink>
            </Button>
          </div>
        </div>
      </nav>
      <ReleaseHighlights release={release} cards={cards} code={diffs.find((diff) => diff.key === 'submit')?.after ?? ''} />
      <ReleaseUpgrade release={release} />
      <ReleasePlatform version={release.version} previous={previous} dependencies={release.dependencies} core={release.coreDependencies} />
      <ReleaseNative browsers={release.untilFound} />
      <ReleaseOverlays />
      <ReleaseComponents cards={cards} />
      <ReleaseParts />
      <ReleaseCore entries={release.widgetEntries} widgets={release.widgets} dependencies={release.coreDependencies} tests={release.widgetTests} />
      <ReleaseSpeed speed={release.speed} bench={release.bench} />
      <ReleaseAccess keys={keys} count={release.keyboard} />
      <ReleaseDirection />
      <ReleaseWorld />
      <ReleaseDates />
      <ReleaseForms />
      <ReleaseTouch />
      <ReleaseLook controls={release.controls} />
      <ReleaseRemoved count={changes.filter((change) => change.kind === 'removed').length} />
      {previous && <ReleaseApi release={release} previous={previous} diffs={diffs} breaking={changes.filter((change) => change.breaking).length} />}
      <ReleaseChanges changes={changes} previous={previous} />
      <ReleaseFinale release={release} templates={templates} />
    </main>
  );
};
