import { Heading, Text } from '@vega-ui/react';
import { TemplateCards } from '@/components/TemplateCards';
import { getDictionary, type Locale } from '@/lib/i18n';
import { getPageMetadata, withSiteName } from '@/lib/site';
import { TEMPLATES } from '@/lib/templates';
import styles from './TemplatesScreen.module.css';

export const getTemplatesMetadata = (locale: Locale) => {
  const t = getDictionary(locale).templates;

  return getPageMetadata(locale, '/templates/', withSiteName(t.title), t.description);
};

export const TemplatesScreen = ({ locale }: { locale: Locale }) => {
  const t = getDictionary(locale).templates;
  const templates = TEMPLATES.map((name) => ({ name, ...t.items[name] }));

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Heading as='h1' className={styles.title}>{t.title}</Heading>
        <Text className={styles.description}>{t.description}</Text>
      </header>
      <TemplateCards templates={templates} />
    </div>
  );
};
