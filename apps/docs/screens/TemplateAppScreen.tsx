import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { DocumentLang } from '@/components/DocumentLang';
import { LocaleProvider } from '@/components/LocaleProvider';
import { TemplateApp } from '@/components/TemplateApp';
import { getDictionary, type Locale } from '@/lib/i18n';
import { withSiteName } from '@/lib/site';
import { getTemplateSourceUrl } from '@/lib/templates';
import type { TemplateParams } from './TemplateScreen';

export const getTemplateAppMetadata = async (locale: Locale, params: Promise<TemplateParams>) => {
  const { name } = await params;
  const template = getDictionary(locale).templates.items[name];

  if (!template) return {};

  return {
    title: { absolute: withSiteName(template.title) },
    description: template.description,
    robots: { index: false },
  };
};

export const TemplateAppScreen = async ({ locale, params }: { locale: Locale, params: Promise<TemplateParams> }) => {
  const { name } = await params;

  if (!getDictionary(locale).templates.items[name]) notFound();

  return (
    <LocaleProvider locale={locale}>
      <DocumentLang locale={locale} />
      <Suspense>
        <TemplateApp name={name} source={getTemplateSourceUrl(name)} />
      </Suspense>
    </LocaleProvider>
  );
};
