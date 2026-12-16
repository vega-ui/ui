'use client';

import { useId, useState } from 'react';
import { Heading, Slider, SliderRange, SliderThumb, SliderThumbIndicator, SliderThumbInput, SliderTrack, Text } from '@vega-ui/react';
import { ComponentIcon, LayoutTemplateIcon, PaintbrushIcon, PuzzleIcon, ShapesIcon, UnplugIcon } from '@vega-ui/icons';
import { ReleaseCopy } from './ReleaseCopy';
import { ReleaseFacts } from './ReleaseFacts';
import { useDictionary } from './LocaleProvider';
import section from './ReleaseSection.module.css';
import styles from './ReleaseParts.module.css';

const FACT_ICONS = [ComponentIcon, ShapesIcon, LayoutTemplateIcon, PuzzleIcon, PaintbrushIcon, UnplugIcon];

const LINES = [
  { part: 'Slider', depth: 0, open: true },
  { part: 'SliderTrack', depth: 1, open: true },
  { part: 'SliderRange', depth: 2, open: false },
  { part: 'SliderTrack', depth: 1, close: true },
  { part: 'SliderThumb', depth: 1, open: true },
  { part: 'SliderThumbInput', depth: 2, open: false },
  { part: 'SliderThumbIndicator', depth: 2, open: false },
  { part: 'SliderThumb', depth: 1, close: true },
  { part: 'Slider', depth: 0, close: true },
];

export const ReleaseParts = () => {
  const t = useDictionary().release.parts;
  const id = useId();
  const [active, setActive] = useState('SliderThumb');

  return (
    <section className={section.section} aria-labelledby={`${id}-title`}>
      <div className={section.header}>
        <Text textStyle='title-lg' className={`${section.eyebrow} ${section.reveal}`}>{t.eyebrow}</Text>
        <Heading textStyle='display' id={`${id}-title`} as='h2' className={`${section.title} ${section.reveal}`}>{t.title}</Heading>
      </div>
      <div className={section.device}>
        <div className={`${section.screen} ${styles.screen}`} data-active={active}>
          <div className={styles.stage}>
            <Slider defaultValue={60} data-part='Slider' className={styles.slider}>
              <SliderTrack data-part='SliderTrack'>
                <SliderRange data-part='SliderRange' />
              </SliderTrack>
              <SliderThumb data-part='SliderThumb'>
                <SliderThumbInput aria-label={t.volume} data-part='SliderThumbInput' />
                <SliderThumbIndicator data-part='SliderThumbIndicator' />
              </SliderThumb>
            </Slider>
            <Text textStyle='body' className={styles.active}>{`<${active}>`}</Text>
          </div>
          <ul data-text-style='body-sm' className={styles.code} aria-label={t.label}>
            {LINES.map((line, index) => {
              const tag = line.close ? `</${line.part}>` : `<${line.part}${line.open ? '' : ' /'}>`;

              return (
                <li key={index} style={{ paddingInlineStart: `${line.depth * 2}ch` }}>
                  {line.close ? <span className={styles.tag}>{tag}</span> : (
                    <button
                      type='button'
                      className={styles.tag}
                      aria-pressed={active === line.part}
                      onFocus={() => setActive(line.part)}
                      onMouseEnter={() => setActive(line.part)}
                      onClick={() => setActive(line.part)}
                    >
                      {tag}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <ReleaseCopy text={t.text} className={section.reveal} />
      <ReleaseFacts icons={FACT_ICONS} facts={t.facts} />
    </section>
  );
};
