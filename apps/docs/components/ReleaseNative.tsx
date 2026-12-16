'use client';

import { useId } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionIcon,
  AccordionItem,
  AccordionTrigger,
  Heading,
  Separator,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
  Text,
} from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';
import { PREVIEWS } from './ComponentPreviews';
import { useDictionary, useLocale } from './LocaleProvider';
import section from './ReleaseSection.module.css';
import styles from './ReleaseNative.module.css';

const ITEMS = ['dialog', 'popover', 'context-menu', 'tooltip', 'find', 'sheet'];
const BROWSER_NAMES: Record<string, string> = { chrome: 'Chrome', edge: 'Edge', firefox: 'Firefox', safari: 'Safari' };

export const ReleaseNative = ({ browsers }: { browsers: string[] }) => {
  const locale = useLocale();
  const t = useDictionary().release.native;
  const id = useId();
  const supported = new Intl.ListFormat(locale).format(browsers.map((browser) => BROWSER_NAMES[browser] ?? browser));

  const find = (
    <Accordion className={styles.accordion}>
      {t.sections.map((item, index) => (
        <AccordionItem key={item.title} value={item.title}>
          <AccordionHeader as='h4'>
            <AccordionTrigger>
              {item.title}
              <AccordionIcon><ChevronDownIcon /></AccordionIcon>
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionContent><Text className={styles.answer}>{item.text}</Text></AccordionContent>
          {index < t.sections.length - 1 && <Separator />}
        </AccordionItem>
      ))}
    </Accordion>
  );

  return (
    <section className={section.section} data-tone='alt' aria-labelledby={`${id}-title`}>
      <div className={section.header} data-align='start'>
        <Text textStyle='title-lg' className={`${section.eyebrow} ${section.reveal}`}>{t.eyebrow}</Text>
        <Heading textStyle='display' id={`${id}-title`} as='h2' className={`${section.title} ${section.reveal}`}>{t.title}</Heading>
      </div>
      <Tabs defaultValue={ITEMS[0]} className={`${styles.viewer} ${section.reveal}`}>
        <TabsList aria-label={t.label} className={styles.list}>
          {ITEMS.map((key) => <TabsTab key={key} value={key}>{t.items[key].name}</TabsTab>)}
        </TabsList>
        <div className={`${styles.panels} ${section.expand}`}>
          {ITEMS.map((key) => (
            <TabsPanel key={key} value={key}>
              <div className={styles.panel}>
                <div className={styles.demo}>{key === 'find' ? find : PREVIEWS[key]?.node}</div>
                <div className={styles.caption}>
                  <Heading textStyle='heading-sm' as='h3' className={styles.name}>{t.items[key].title}</Heading>
                  <Text textStyle='label-lg' className={styles.text}>{t.items[key].text.replace('{word}', t.word)}</Text>
                  {key === 'find' && browsers.length > 0 && <Text textStyle='body-sm' className={styles.support}>{t.support.replace('{browsers}', supported)}</Text>}
                </div>
              </div>
            </TabsPanel>
          ))}
        </div>
      </Tabs>
    </section>
  );
};
