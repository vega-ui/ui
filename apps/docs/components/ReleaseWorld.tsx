'use client';

import { useId, useState } from 'react';
import {
  Calendar,
  CalendarContent,
  CalendarDays,
  CalendarDaysScroller,
  CalendarHeader,
  CalendarHeading,
  CalendarMonthLabel,
  CalendarNextButton,
  CalendarPrevButton,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarYearLabel,
  DayPickerCell,
  DayPickerScrollerContent,
  DayPickerScrollerLayout,
  Heading,
  Icon,
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  SegmentedControlItemInput,
  Text,
} from '@vega-ui/react';
import { ChevronLeftIcon, ChevronRightIcon, BinaryIcon, CalendarRangeIcon, HardDriveIcon, LanguagesIcon, PhoneIcon, ServerIcon } from '@vega-ui/icons';
import { formatFileSize } from '@vega-ui/i18n';
import { CALENDARS, PRESETS } from './HomeWorld';
import { ReleaseCopy } from './ReleaseCopy';
import { ReleaseFacts } from './ReleaseFacts';
import { useDictionary, useLocale } from './LocaleProvider';
import section from './ReleaseSection.module.css';
import styles from './ReleaseWorld.module.css';

const FACT_ICONS = [LanguagesIcon, PhoneIcon, BinaryIcon, HardDriveIcon, CalendarRangeIcon, ServerIcon];

export const ReleaseWorld = () => {
  const locale = useLocale();
  const t = useDictionary().release.world;
  const id = useId();
  const [preset, setPreset] = useState(PRESETS[0]);
  const [date, setDate] = useState<string | undefined>('2026-10-23');
  const calendarName = new Intl.DisplayNames(locale, { type: 'calendar' }).of(preset.calendar) ?? preset.calendar;
  const caption = t.caption.replace('{calendar}', calendarName).replace('{direction}', preset.dir === 'rtl' ? t.rtl : t.ltr);
  const shown = date ? new Intl.DateTimeFormat(preset.locale, { calendar: preset.calendar, dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date)) : '—';

  return (
    <section className={section.section} data-tone='alt' aria-labelledby={`${id}-title`}>
      <div className={section.header}>
        <Text textStyle='title-lg' className={`${section.eyebrow} ${section.reveal}`}>{t.eyebrow}</Text>
        <Heading textStyle='display' id={`${id}-title`} as='h2' className={`${section.title} ${section.reveal}`}>{t.title}</Heading>
      </div>
      <div className={section.device}>
        <div className={`${section.screen} ${styles.screen}`}>
          <div className={styles.reading}>
            <p data-text-style='display' key={shown} lang={preset.locale} dir={preset.dir} className={styles.shown} suppressHydrationWarning>{shown}</p>
            <p data-text-style='body' className={styles.value}>
              <span>{t.value}</span>
              <code>{date ?? '—'}</code>
            </p>
            <p data-text-style='body' className={styles.value}>
              <span>{t.size}</span>
              <code lang={preset.locale} dir={preset.dir} suppressHydrationWarning>{formatFileSize(1_572_864, preset.locale)}</code>
            </p>
          </div>
          <div className={styles.stage}>
        <Calendar
          key={preset.locale}
          lang={preset.locale}
          dir={preset.dir}
          locale={preset.locale}
          calendar={CALENDARS[preset.calendar]}
          value={date}
          onChangeValue={setDate}
          className={styles.calendar}
        >
          <CalendarHeader>
            <CalendarPrevButton square aria-label={preset.previous}><Icon><ChevronLeftIcon /></Icon></CalendarPrevButton>
            <CalendarHeading>
              <Text style={{ fontWeight: 600 }}><CalendarMonthLabel /> <CalendarYearLabel /></Text>
            </CalendarHeading>
            <CalendarNextButton square aria-label={preset.next}><Icon><ChevronRightIcon /></Icon></CalendarNextButton>
          </CalendarHeader>
          <CalendarContent>
            <CalendarDays>
              <CalendarWeekdays format='narrow'>
                <CalendarWeekday />
              </CalendarWeekdays>
              <CalendarDaysScroller>
                <DayPickerScrollerContent>
                  <DayPickerScrollerLayout>
                    <DayPickerCell />
                  </DayPickerScrollerLayout>
                </DayPickerScrollerContent>
              </CalendarDaysScroller>
            </CalendarDays>
          </CalendarContent>
        </Calendar>
          </div>
        </div>
      </div>
      <SegmentedControl
        size='md'
        variant='secondary'
        name={`${id}-calendar`}
        aria-label={t.calendars}
        value={preset.locale}
        onChangeValue={(value) => setPreset(PRESETS.find((entry) => entry.locale === value) ?? PRESETS[0])}
        className={styles.locales}
      >
        {PRESETS.map((entry) => (
          <SegmentedControlItem key={entry.locale} value={entry.locale}>
            <SegmentedControlItemInput />
            <span lang={entry.locale}>{entry.name}</span>
          </SegmentedControlItem>
        ))}
        <SegmentedControlIndicator />
      </SegmentedControl>
      <p data-text-style='label-lg' className={styles.caption} aria-live='polite'>
        <strong lang={preset.locale}>{preset.name}</strong>
        {` ${caption}`}
      </p>
      <ReleaseCopy text={t.text} className={section.reveal} />
      <ReleaseFacts icons={FACT_ICONS} facts={t.facts} />
    </section>
  );
};
