'use client';

import { useId } from 'react';
import { Heading, Text } from '@vega-ui/react';
import { AccentPicker } from './AccentPicker';
import { PREVIEWS } from './ComponentPreviews';
import { RadiusPicker } from './RadiusPicker';
import { ReleaseCopy } from './ReleaseCopy';
import { ReleaseFacts } from './ReleaseFacts';
import { useDictionary } from './LocaleProvider';
import section from './ReleaseSection.module.css';
import styles from './ReleaseLook.module.css';

const SCENE = ['button', 'switch', 'slider', 'segmented-control', 'checkbox', 'progress'];

export const ReleaseLook = ({ controls }: { controls: number[] }) => {
  const t = useDictionary();
  const id = useId();

  return (
    <section className={section.section} aria-labelledby={`${id}-title`}>
      <div className={section.header}>
        <Text textStyle='title-lg' className={`${section.eyebrow} ${section.reveal}`}>{t.release.look.eyebrow}</Text>
        <Heading textStyle='display' id={`${id}-title`} as='h2' className={`${section.title} ${section.reveal}`}>{t.release.look.title}</Heading>
      </div>
      <ReleaseCopy text={t.release.look.text} className={section.reveal} />
      <div className={`${styles.controls} ${section.reveal}`}>
        <AccentPicker name={`${id}-accent`} />
        <RadiusPicker name={`${id}-radius`} />
      </div>
      <div role='group' aria-label={t.release.look.label} className={section.tiles}>
        {SCENE.filter((slug) => PREVIEWS[slug]).map((slug) => (
          <div key={slug} className={`${section.tile} ${section.reveal}`} data-stretch>
            {PREVIEWS[slug].node}
          </div>
        ))}
      </div>
      <ReleaseFacts facts={t.release.look.facts.map((fact) => ({ ...fact, text: fact.text.replace('{controls}', controls.join(' · ')) }))} />
    </section>
  );
};
