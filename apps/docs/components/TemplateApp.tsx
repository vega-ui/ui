'use client';

import { useSyncExternalStore } from 'react';
import NextLink from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  Button,
  Icon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  SegmentedControlItemInput,
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
  Separator,
  Text,
} from '@vega-ui/react';
import { ChevronDownIcon, ChevronLeft, ExternalLink, Info, Moon, SlidersHorizontal, Sun } from '@vega-ui/icons';
import { useTheme } from 'next-themes';
import { EXAMPLES, SCENARIOS } from '@/generated/examples';
import { localize } from '@/lib/i18n';
import { useDictionary, useLocale } from './LocaleProvider';
import styles from './TemplateApp.module.css';

const THEMES = ['light', 'dark'] as const;

const DIRECTIONS = ['ltr', 'rtl'] as const;

const subscribe = () => () => {};

const pickOption = <Option extends string>(options: readonly Option[], value: string | null, fallback: Option) => {
  const match = options.find((option) => option === value);

  if (!match) return fallback;

  return match;
};

export const TemplateApp = ({ name, source }: { name: string, source: string }) => {
  const locale = useLocale();
  const t = useDictionary().templates;
  const Template = EXAMPLES[`templates/${name}/index.tsx`];
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);

  const scenario = pickOption(SCENARIOS, searchParams.get('scenario'), 'default');
  const theme = pickOption(THEMES, searchParams.get('theme'), resolvedTheme === 'dark' ? 'dark' : 'light');
  const dir = pickOption(DIRECTIONS, searchParams.get('dir'), 'ltr');

  const changeParam = (key: string, value: string | null) => {
    if (!value) return;

    const next = new URLSearchParams(searchParams);
    next.set(key, value);
    router.replace(`${pathname}?${next}${window.location.hash}`, { scroll: false });
  };

  if (!Template) return null;

  if (!mounted) return <div className={styles.app} />;

  return (
    <>
      <div key={scenario} dir={dir} lang='en' className={`${styles.app} ${theme}`}>
        <Template scenario={scenario} />
      </div>
      {!searchParams.has('embed') && (
        <div className={`${styles.corner} ${theme}`}>
          <Popover placement='top-end'>
            <PopoverTrigger asChild>
              <Button square size='sm' variant='primary' appearance='ghost' aria-label={t.controls} className={styles.trigger}>
                <Icon size='xs'><SlidersHorizontal /></Icon>
              </Button>
            </PopoverTrigger>
            <PopoverContent role='dialog' aria-label={t.controls} className={styles.content}>
              <nav aria-label={t.items[name].title} className={styles.links}>
                <NextLink href={localize(locale, '/templates/')} className={styles.link}>
                  <ChevronLeft size={16} aria-hidden='true' />
                  {t.all}
                </NextLink>
                <NextLink href={localize(locale, `/templates/${name}/`)} className={styles.link}>
                  <Info size={16} aria-hidden='true' />
                  {t.about}
                </NextLink>
                <a href={source} className={styles.link}>
                  <ExternalLink size={16} aria-hidden='true' />
                  {t.source}
                </a>
              </nav>
              <Separator />
              <div className={styles.row}>
                <Text id='template-app-scenario' textStyle='body-sm'>{t.scenario}</Text>
                <Select size='sm' variant='inline' value={scenario} onChangeValue={(value) => changeParam('scenario', value)}>
                  <SelectCombobox aria-labelledby='template-app-scenario'>
                    <SelectValue />
                    <SelectIcon><ChevronDownIcon /></SelectIcon>
                  </SelectCombobox>
                  <SelectListbox>
                    {Object.entries(t.scenarios).map(([value, label]) => <SelectOption key={value} value={value}>{label}</SelectOption>)}
                  </SelectListbox>
                </Select>
              </div>
              <div className={styles.row}>
                <Text id='template-app-theme' textStyle='body-sm'>{t.theme}</Text>
                <SegmentedControl size='sm' variant='secondary' name={`${name}-app-theme`} aria-labelledby='template-app-theme' value={theme} onChangeValue={(value) => changeParam('theme', value)}>
                  <SegmentedControlItem value='light'>
                    <SegmentedControlItemInput aria-label={t.light} />
                    <Icon size='xs'><Sun /></Icon>
                  </SegmentedControlItem>
                  <SegmentedControlItem value='dark'>
                    <SegmentedControlItemInput aria-label={t.dark} />
                    <Icon size='xs'><Moon /></Icon>
                  </SegmentedControlItem>
                  <SegmentedControlIndicator />
                </SegmentedControl>
              </div>
              <div className={styles.row}>
                <Text id='template-app-dir' textStyle='body-sm'>{t.direction}</Text>
                <SegmentedControl size='sm' variant='secondary' name={`${name}-app-dir`} aria-labelledby='template-app-dir' value={dir} onChangeValue={(value) => changeParam('dir', value)}>
                  <SegmentedControlItem value='ltr'>
                    <SegmentedControlItemInput />
                    LTR
                  </SegmentedControlItem>
                  <SegmentedControlItem value='rtl'>
                    <SegmentedControlItemInput />
                    RTL
                  </SegmentedControlItem>
                  <SegmentedControlIndicator />
                </SegmentedControl>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      )}
    </>
  );
};
