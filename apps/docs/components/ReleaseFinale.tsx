'use client';

import { useId } from 'react';
import NextLink from 'next/link';
import { Button, Heading, Icon, Text } from '@vega-ui/react';
import { ChevronRight } from '@vega-ui/icons';
import { CopyButton } from './CodeBlock';
import { localize } from '@/lib/i18n';
import type { Release } from '@/lib/release';
import { useDictionary, useLocale } from './LocaleProvider';
import section from './ReleaseSection.module.css';
import styles from './ReleaseFinale.module.css';

export const ReleaseFinale = ({ release, templates }: { release: Release, templates: number }) => {
  const locale = useLocale();
  const t = useDictionary().release.finale;
  const id = useId();
  const major = release.version.split('.')[0];
  const install = `pnpm add @vega-ui/react@${major} @vega-ui/theme-core@${major}`;
  const browsers = Object.entries(release.browsers).reduce((text, [name, version]) => text.replace(`{${name}}`, String(version)), t.browsers);
  const counts: Record<string, number> = { components: release.components, templates };

  return (
    <>
      <section className={`${section.section} ${styles.finale}`} aria-labelledby={`${id}-finale`}>
        <div className={section.header}>
          <Heading textStyle='display' id={`${id}-finale`} as='h2' className={`${styles.title} ${section.zoom}`}>{t.title}</Heading>
          <Text textStyle='title-lg' className={`${styles.text} ${section.reveal}`}>{t.text}</Text>
        </div>
        <div className={`${styles.command} ${section.reveal}`}>
          <code>{install}</code>
          <CopyButton code={install} />
        </div>
        <div className={styles.actions}>
          <Button asChild size='md' className={styles.pill}>
            <NextLink href={localize(locale, '/docs/getting-started/')}>{t.start}</NextLink>
          </Button>
          <Button asChild size='md' appearance='transparent' className={styles.pill}>
            <a href='#changes'>
              {t.changes}
              <Icon size='sm'><ChevronRight /></Icon>
            </a>
          </Button>
        </div>
      </section>
      <section className={`light ${section.section} ${styles.more}`} aria-labelledby={`${id}-more`}>
        <div className={section.header} data-align='start'>
          <Heading textStyle='display' id={`${id}-more`} as='h2' className={section.title} data-size='md'>{t.more}</Heading>
        </div>
        <ul className={styles.cards}>
          {t.cards.map((card) => (
            <li key={card.key}>
              <NextLink href={localize(locale, card.href)} className={styles.card}>
                <span data-text-style='label-sm' className={styles.eyebrow}>{card.eyebrow}</span>
                <span data-text-style='heading-sm' className={styles.name}>{card.title.replace('{count}', String(counts[card.key] ?? ''))}</span>
                <span data-text-style='body-sm' className={styles.summary}>{card.text}</span>
                <Icon size='sm' className={styles.chevron}><ChevronRight /></Icon>
              </NextLink>
            </li>
          ))}
        </ul>
        <ol data-text-style='caption' className={styles.notes}>
          <li>{t.dependencies}</li>
          {release.react && <li>{t.react.replace('{react}', release.react.replace(/^\D+/, '').split('.')[0])}</li>}
          <li>{browsers}</li>
          <li>{t.source}</li>
        </ol>
      </section>
    </>
  );
};
