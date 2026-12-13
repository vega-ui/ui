'use client';

import { useId, useState } from 'react';
import { Heading, SegmentedControl, SegmentedControlIndicator, SegmentedControlItem, SegmentedControlItemInput, Text } from '@vega-ui/react';
import type { Release } from '@/lib/release';
import { ReleaseCopy } from './ReleaseCopy';
import { useDictionary, useLocale } from './LocaleProvider';
import section from './ReleaseSection.module.css';
import styles from './ReleaseBench.module.css';

type Bench = Release['bench'];
type Engine = Bench['engines'][number]['engine'];
type Pair = { before: number, after: number };

const ENGINE_NAMES: Record<Engine, string> = { chromium: 'Chromium', firefox: 'Firefox', webkit: 'WebKit' };

const getTrend = (pair: Pair, format: (value: number) => string) => {
  if (format(pair.before) === format(pair.after)) return 'same';
  if (pair.after > pair.before) return 'worse';

  return 'better';
};

export const ReleaseBench = ({ bench }: { bench: Bench }) => {
  const locale = useLocale();
  const t = useDictionary().release.speed.bench;
  const id = useId();
  const [engine, setEngine] = useState<Engine>('chromium');
  const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 });
  const kilobytes = new Intl.NumberFormat(locale, { style: 'unit', unit: 'kilobyte', maximumFractionDigits: 1 });
  const milliseconds = new Intl.NumberFormat(locale, { maximumSignificantDigits: 2 });
  const factor = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const count = new Intl.NumberFormat(locale);
  const fill = (text: string) => text
    .replace('{count}', count.format(bench.sizes.length))
    .replace('{previous}', bench.previous);
  const label = (key: string) => {
    const scenario = bench.scenarios.find((entry) => entry.key === key)!;

    return t.scenarios[key].replace('{scale}', scenario.scale === null ? '' : count.format(scenario.scale));
  };
  const describe = (ratio: number) => {
    const rounded = Math.round(Math.abs(1 - ratio) * 100) / 100;
    if (rounded === 0) return t.same;

    return (ratio < 1 ? t.faster : t.slower).replace('{percent}', percent.format(rounded));
  };
  const summary = bench.engines.find((entry) => entry.engine === engine)!;
  const cell = (pair: Pair, format: (value: number) => string) => (
    <td data-trend={getTrend(pair, format)}>{`${format(pair.before)} → ${format(pair.after)}`}</td>
  );

  return (
    <div className={styles.bench}>
      <Heading textStyle='heading-lg' as='h3' className={`${styles.title} ${section.reveal}`}>{t.title}</Heading>
      <ReleaseCopy text={fill(t.text)} className={section.reveal} />
      <dl className={section.stats}>
        <div className={`${section.stat} ${section.reveal}`}>
          <dt data-text-style='label' className={section.caption}>{t.biggest.replace('{scenario}', label(bench.biggest.key))}</dt>
          <dd data-text-style='display' className={section.value}>{`${factor.format(bench.biggest.factor)}×`}</dd>
        </div>
        <div className={`${section.stat} ${section.reveal}`}>
          <dt data-text-style='label' className={section.caption}>{t.renders}</dt>
          <dd data-text-style='display' className={section.value}>{percent.format(1 - bench.renders.after / bench.renders.before)}</dd>
        </div>
        <div className={`${section.stat} ${section.reveal}`}>
          <dt data-text-style='label' className={section.caption}>
            {fill(t.library)}
            <br />
            {fill(t.libraryBefore).replace('{size}', kilobytes.format(bench.library.before / 1000))}
          </dt>
          <dd data-text-style='display' className={section.value}>{kilobytes.format(bench.library.after / 1000)}</dd>
        </div>
      </dl>
      <div className={`${styles.panel} ${section.reveal}`}>
        <div className={styles.toolbar}>
          <SegmentedControl
            size='sm'
            variant='primary'
            name={`${id}-engine`}
            aria-label={t.engine}
            value={engine}
            onChangeValue={(value) => setEngine(value as Engine)}
          >
            {bench.engines.map((entry) => (
              <SegmentedControlItem key={entry.engine} value={entry.engine}>
                <SegmentedControlItemInput />
                {ENGINE_NAMES[entry.engine]}
              </SegmentedControlItem>
            ))}
            <SegmentedControlIndicator />
          </SegmentedControl>
          <Text textStyle='body-sm' className={styles.summary} aria-live='polite'>
            {t.summary
              .replace('{engine}', ENGINE_NAMES[engine])
              .replace('{faster}', count.format(summary.faster))
              .replace('{count}', count.format(bench.scenarios.length))
              .replace('{average}', describe(summary.ratio))}
          </Text>
        </div>
        <div className={styles.scroller} tabIndex={0} role='region' aria-label={t.title}>
          <table data-text-style='body-sm' className={styles.table}>
            <thead>
              <tr>
                <th scope='col'>{t.scenario}</th>
                <th scope='col'>{t.time}</th>
                <th scope='col'>{t.rendersColumn}</th>
              </tr>
            </thead>
            <tbody>
              {bench.scenarios.map((scenario) => (
                <tr key={scenario.key}>
                  <th scope='row'>{label(scenario.key)}</th>
                  {cell(scenario.engines[engine], milliseconds.format)}
                  {cell(scenario.renders, count.format)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Text textStyle='caption' className={styles.legend}>{fill(t.legend)}</Text>
      </div>
      <div className={`${styles.panel} ${section.reveal}`}>
        <Heading textStyle='title' as='h4' className={styles.subtitle}>{t.sizes}</Heading>
        <div className={styles.scroller} tabIndex={0} role='region' aria-label={t.sizes}>
          <table data-text-style='body-sm' className={styles.table}>
            <thead>
              <tr>
                <th scope='col'>{t.component}</th>
                <th scope='col'>{t.size}</th>
              </tr>
            </thead>
            <tbody>
              {bench.sizes.map((entry) => (
                <tr key={entry.name}>
                  <th scope='row' className={styles.code}>{entry.name}</th>
                  {cell(entry.size, (value) => kilobytes.format(value / 1000))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Text textStyle='caption' className={styles.legend}>{`${fill(t.legend)} ${t.sizeLegend}`}</Text>
      </div>
      <Text textStyle='caption' className={styles.note}>
        {t.note
          .replace('{actionRuns}', count.format(bench.method.actionRuns))
          .replace('{mountRuns}', count.format(bench.method.mountRuns))
          .replace('{cpu}', bench.cpu)
          .replace('{chromium}', bench.browsers.chromium)
          .replace('{firefox}', bench.browsers.firefox)
          .replace('{webkit}', bench.browsers.webkit)
          .replace('{date}', bench.measured)}
      </Text>
    </div>
  );
};
