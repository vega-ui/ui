'use client';

import { useId, useState, type CSSProperties } from 'react';
import { Heading, SegmentedControl, SegmentedControlIndicator, SegmentedControlItem, SegmentedControlItemInput, Text } from '@vega-ui/react';
import type { Release } from '@/lib/release';
import { ReleaseCopy } from './ReleaseCopy';
import { useDictionary, useLocale } from './LocaleProvider';
import section from './ReleaseSection.module.css';
import styles from './ReleaseBench.module.css';

type Bench = Release['bench'];
type Engine = Bench['engines'][number]['engine'];

export const ENGINE_NAMES: Record<Engine, string> = { chromium: 'Chromium', firefox: 'Firefox', webkit: 'WebKit' };

export const ReleaseBench = ({ bench }: { bench: Bench }) => {
  const locale = useLocale();
  const t = useDictionary().release.speed.bench;
  const id = useId();
  const [engine, setEngine] = useState<Engine>('chromium');
  const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 });
  const drop = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1, roundingMode: 'trunc' });
  const kilobytes = new Intl.NumberFormat(locale, { style: 'unit', unit: 'kilobyte', maximumFractionDigits: 1 });
  const milliseconds = new Intl.NumberFormat(locale, { maximumSignificantDigits: 2, maximumFractionDigits: 0, roundingPriority: 'morePrecision' });
  const millisecondUnit = new Intl.NumberFormat(locale, { style: 'unit', unit: 'millisecond', maximumSignificantDigits: 2, maximumFractionDigits: 0, roundingPriority: 'morePrecision' });
  const factor = new Intl.NumberFormat(locale, { maximumSignificantDigits: 2, maximumFractionDigits: 0, roundingPriority: 'morePrecision' });
  const count = new Intl.NumberFormat(locale);
  const fill = (text: string) => text
    .replace('{count}', count.format(bench.interactions))
    .replace('{previous}', bench.previous);
  const label = (key: string) => {
    const scale = bench.scales[key];

    return t.scenarios[key].replace('{scale}', scale === null ? '' : count.format(scale));
  };
  const largest = Math.max(...bench.scenarios.map((scenario) => scenario.engines[engine].before / scenario.engines[engine].after));
  const decades = Array.from({ length: bench.decades + 1 }, (_, index) => index);
  const shareName = (name: string | null) => name ?? t.other;
  const stack = (side: 'before' | 'after') => {
    const total = side === 'before' ? bench.renders.before : bench.renders.after;

    return (
      <div className={styles.stackRow}>
        <span data-text-style='label' className={styles.stackLabel}>{side === 'before' ? bench.previous : '3.0'}</span>
        <span className={styles.stackTrack} aria-hidden='true'>
          <span className={styles.stack} style={{ '--share': (total / bench.renders.before).toFixed(4) } as CSSProperties}>
            {bench.renderShares.map((share, index) => (
              <span key={shareName(share.name)} className={styles.segment} data-shade={index} style={{ flexGrow: share[side] }} />
            ))}
          </span>
        </span>
        <span data-text-style='title' className={styles.total}>{count.format(total)}</span>
      </div>
    );
  };

  return (
    <div className={styles.bench}>
      <Heading textStyle='heading-lg' as='h3' className={`${styles.title} ${section.reveal}`}>{t.title}</Heading>
      <ReleaseCopy text={fill(t.text)} className={section.reveal} />
      <dl className={section.stats}>
        <div className={`${section.stat} ${section.reveal}`}>
          <dt data-text-style='label' className={section.caption}>{t.biggest.replace('{scenario}', label(bench.biggest.key))}</dt>
          <dd data-text-style='display' className={section.value}>{`${count.format(Math.round(bench.biggest.factor))}×`}</dd>
        </div>
        <div className={`${section.stat} ${section.reveal}`}>
          <dt data-text-style='label' className={section.caption}>{t.renders}</dt>
          <dd data-text-style='display' className={section.value}>{percent.format(1 - bench.renders.after / bench.renders.before)}</dd>
        </div>
        <div className={`${section.stat} ${section.reveal}`}>
          <dt data-text-style='label' className={section.caption}>{t.everywhere}</dt>
          <dd data-text-style='display' className={section.value}>{count.format(bench.scenarios.length)}</dd>
        </div>
      </dl>

      <div className={`${styles.panel} ${section.reveal}`}>
        <Heading textStyle='heading' as='h4' className={styles.subtitle}>{t.engines}</Heading>
        <Text textStyle='body-sm' className={styles.key}>
          <span data-series='now'>3.0</span>
          <span data-series='saved'>{t.saved}</span>
        </Text>
        <dl className={styles.kpis}>
          {bench.engines.map((entry) => (
            <div key={entry.engine} className={styles.kpi} style={{ '--time': (1 / entry.speedUp).toFixed(4) } as CSSProperties}>
              <dt data-text-style='label' className={styles.marker}>{ENGINE_NAMES[entry.engine]}</dt>
              <dd data-text-style='display' className={styles.kpiValue}>{`${factor.format(entry.speedUp)}×`}</dd>
              <dd data-text-style='body-sm' className={styles.kpiCaption}>{t.lessTime.replace('{percent}', percent.format(1 - 1 / entry.speedUp))}</dd>
              <dd className={styles.split} aria-hidden='true'>
                <span className={styles.splitNow} />
                <span className={styles.splitSaved} />
              </dd>
            </div>
          ))}
        </dl>
        <Text textStyle='caption' className={styles.note}>{fill(t.enginesNote)}</Text>
      </div>

      <div className={`${styles.panel} ${section.reveal}`}>
        <div className={styles.head}>
          <Heading textStyle='heading' as='h4' className={styles.subtitle}>{t.factors.replace('{factor}', count.format(Math.round(largest)))}</Heading>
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
        </div>
        <div className={styles.rows}>
          <div className={styles.axis} aria-hidden='true'>
            <span className={styles.ticks}>
              {decades.map((decade) => (
                <span
                  key={decade}
                  data-text-style='caption'
                  className={styles.tick}
                  data-minor={decade % 2 === 1 || undefined}
                  style={{ '--at': (decade / bench.decades).toFixed(4) } as CSSProperties}
                >
                  {`${count.format(10 ** decade)}×`}
                </span>
              ))}
            </span>
          </div>
          <ol className={styles.list}>
            {bench.scenarios.map((scenario) => {
              const time = scenario.engines[engine];
              const speedUp = time.before / time.after;

              return (
                <li key={scenario.key} className={styles.row} style={{ '--share': (Math.log10(speedUp) / bench.decades).toFixed(4) } as CSSProperties}>
                  <span className={styles.rowLabel}>
                    <span data-text-style='label'>{label(scenario.key)}</span>
                    <span data-text-style='caption' className={styles.muted}>
                      {`${milliseconds.format(time.before)} → ${millisecondUnit.format(time.after)}`}
                    </span>
                  </span>
                  <span className={styles.track} aria-hidden='true'>
                    <span className={styles.bar} />
                  </span>
                  <span data-text-style='title' className={styles.rowValue}>{`${factor.format(speedUp)}×`}</span>
                </li>
              );
            })}
          </ol>
        </div>
        <Text textStyle='caption' className={styles.note}>{t.factorsNote}</Text>
      </div>

      <div className={`${styles.panel} ${section.reveal}`}>
        <Heading textStyle='heading' as='h4' className={styles.subtitle}>{t.componentRenders}</Heading>
        <div className={styles.stacks}>
          {stack('before')}
          {stack('after')}
        </div>
        <dl className={styles.legend}>
          {bench.renderShares.map((share, index) => (
            <div key={shareName(share.name)} className={styles.legendRow}>
              <dt data-text-style='label' className={styles.legendName} data-shade={index}>{shareName(share.name)}</dt>
              <dd data-text-style='label' className={styles.muted}>{`${count.format(share.before)} → ${count.format(share.after)}`}</dd>
              <dd data-text-style='label' className={styles.legendDrop}>{share.after < share.before ? drop.format(share.after / share.before - 1) : ''}</dd>
            </div>
          ))}
        </dl>
        <Text textStyle='caption' className={styles.note}>{fill(t.componentRendersNote)}</Text>
      </div>

      <div className={`${styles.panel} ${section.reveal}`}>
        <Heading textStyle='heading' as='h4' className={styles.subtitle}>{t.sizes}</Heading>
        <Text textStyle='body-sm' className={styles.key}>
          <span data-series='now'>3.0</span>
          <span data-series='saved'>{t.saved}</span>
        </Text>
        <ol className={styles.list}>
          {bench.sizes.map((entry) => (
            <li key={entry.name} className={styles.row} style={{ '--share': (entry.after / entry.before).toFixed(4) } as CSSProperties}>
              <span className={styles.rowLabel}>
                <span data-text-style='label-lg' className={styles.code}>{entry.name}</span>
                <span data-text-style='caption' className={styles.muted}>
                  {`${kilobytes.format(entry.before / 1000)} → ${kilobytes.format(entry.after / 1000)}`}
                </span>
              </span>
              <span className={styles.track} aria-hidden='true'>
                <span className={styles.bar} data-series='now' />
                <span className={styles.saved} />
              </span>
              <span data-text-style='title' className={styles.rowValue}>{drop.format(entry.after / entry.before - 1)}</span>
            </li>
          ))}
        </ol>
        <Text textStyle='caption' className={styles.note}>{fill(t.sizesNote)}</Text>
      </div>

      <Text textStyle='caption' className={styles.method}>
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
