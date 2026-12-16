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

  return (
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
          <NextLink href={localize(locale, '/components/')}>
            {t.components.replace('{count}', String(release.components))}
            <Icon size='sm'><ChevronRight /></Icon>
          </NextLink>
        </Button>
        <Button asChild size='md' appearance='transparent' className={styles.pill}>
          <NextLink href={localize(locale, '/templates/')}>
            {t.templates.replace('{count}', String(templates))}
            <Icon size='sm'><ChevronRight /></Icon>
          </NextLink>
        </Button>
        <Button asChild size='md' appearance='transparent' className={styles.pill}>
          <a href='#changes'>
            {t.changes}
            <Icon size='sm'><ChevronRight /></Icon>
          </a>
        </Button>
      </div>
      <ol data-text-style='caption' className={styles.notes}>
        <li>{t.dependencies}</li>
        {release.react && <li>{t.react.replace('{react}', release.react.replace(/^\D+/, '').split('.')[0])}</li>}
        <li>{browsers}</li>
        <li>{t.source}</li>
      </ol>
    </section>
  );
};
