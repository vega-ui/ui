'use client';

import NextLink from 'next/link';
import { Button, Icon } from '@vega-ui/react';
import { Maximize2 } from '@vega-ui/icons';
import { localize } from '@/lib/i18n';
import { useDictionary, useLocale } from './LocaleProvider';
import { TemplateShot } from './TemplateShot';
import styles from './TemplatePreview.module.css';

export const TemplatePreview = ({ name }: { name: string }) => {
  const locale = useLocale();
  const t = useDictionary().templates;

  return (
    <div role='group' aria-label={t.preview} className={styles.preview}>
      <div className={styles.toolbar}>
        <Button asChild size='sm'>
          <NextLink href={localize(locale, `/templates/${name}/app/`)}>
            <Icon size='xs'><Maximize2 /></Icon>
            {t.fullscreen}
          </NextLink>
        </Button>
      </div>
      <div className={styles.stage}>
        <TemplateShot name={name} viewport='desktop' className={styles.shot} />
        <TemplateShot name={name} viewport='mobile' className={`${styles.shot} ${styles.mobile}`} />
      </div>
    </div>
  );
};
