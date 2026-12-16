'use client';

import { useId, useState, type ReactNode } from 'react';
import {
  Badge,
  Button,
  Checkbox,
  CheckboxCheckedIcon,
  CheckboxIndicator,
  CheckboxInput,
  Heading,
  Switch,
  SwitchIndicator,
  SwitchInput,
  Text,
} from '@vega-ui/react';
import { ActivityIcon, CheckIcon, ContrastIcon, DropletsIcon, EyeIcon, RulerIcon, TypeIcon } from '@vega-ui/icons';
import { AccentPicker } from './AccentPicker';
import { PREVIEWS } from './ComponentPreviews';
import { RadiusPicker } from './RadiusPicker';
import { ReleaseCopy } from './ReleaseCopy';
import { ReleaseFacts } from './ReleaseFacts';
import { useDictionary } from './LocaleProvider';
import section from './ReleaseSection.module.css';
import styles from './ReleaseLook.module.css';

const FACT_ICONS = [DropletsIcon, ActivityIcon, RulerIcon, TypeIcon, ContrastIcon, EyeIcon];

const SIZES = ['sm', 'md', 'lg'] as const;

const BADGES = [['success', 'Active'], ['warning', 'Beta'], ['error', 'Failed'], ['info', 'New']] as const;

export const ReleaseLook = ({ controls }: { controls: number[] }) => {
  const t = useDictionary();
  const id = useId();
  const [accent, setAccent] = useState<string>();
  const [radius, setRadius] = useState<string>();
  const tiles = t.release.look.tiles;

  const scene: { key: string, caption: string, node: ReactNode }[] = [
    {
      key: 'heights',
      caption: tiles.heights.replace('{controls}', controls.join(' · ')),
      node: (
        <div className={styles.row}>
          {SIZES.map((size) => <Button key={size} size={size}>{size.toUpperCase()}</Button>)}
        </div>
      ),
    },
    { key: 'select', caption: tiles.select, node: PREVIEWS.select.node },
    { key: 'menu', caption: tiles.menu, node: PREVIEWS.menu.node },
    { key: 'dialog', caption: tiles.dialog, node: PREVIEWS.dialog.node },
    { key: 'tabs', caption: tiles.tabs, node: PREVIEWS.tabs.node },
    { key: 'segments', caption: tiles.segments, node: PREVIEWS['segmented-control'].node },
    {
      key: 'badge',
      caption: tiles.badge,
      node: (
        <div className={styles.badges}>
          {BADGES.map(([variant, label]) => <Badge key={variant} variant={variant} appearance='fill'>{label}</Badge>)}
          {BADGES.map(([variant, label]) => <Badge key={variant} variant={variant} appearance='ghost'>{label}</Badge>)}
        </div>
      ),
    },
    { key: 'alert', caption: tiles.alert, node: PREVIEWS.alert.node },
    {
      key: 'disabled',
      caption: tiles.disabled,
      node: (
        <div className={styles.row}>
          <Button disabled>Save</Button>
          <Checkbox>
            <CheckboxInput defaultChecked disabled aria-label='Checked' />
            <CheckboxIndicator>
              <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
            </CheckboxIndicator>
          </Checkbox>
          <Switch>
            <SwitchInput defaultChecked disabled aria-label='On' />
            <SwitchIndicator />
          </Switch>
        </div>
      ),
    },
  ];

  return (
    <section className={section.section} aria-labelledby={`${id}-title`}>
      <div className={section.header}>
        <Text textStyle='title-lg' className={`${section.eyebrow} ${section.reveal}`}>{t.release.look.eyebrow}</Text>
        <Heading textStyle='display' id={`${id}-title`} as='h2' className={`${section.title} ${section.reveal}`}>{t.release.look.title}</Heading>
      </div>
      <ReleaseCopy text={t.release.look.text} className={section.reveal} />
      <div data-accent={accent} data-radius={radius} className={styles.stage}>
        <div className={`${styles.controls} ${section.reveal}`}>
          <AccentPicker name={`${id}-accent`} value={accent} onChangeValue={setAccent} />
          <RadiusPicker name={`${id}-radius`} value={radius} onChangeValue={setRadius} />
        </div>
        <div role='group' aria-label={t.release.look.label} className={section.tiles}>
          {scene.map((tile) => (
            <figure key={tile.key} className={`${section.tile} ${styles.tile} ${section.reveal}`}>
              <div className={styles.demo}>{tile.node}</div>
              <Text asChild textStyle='body-sm' className={styles.caption}><figcaption>{tile.caption}</figcaption></Text>
            </figure>
          ))}
        </div>
      </div>
      <ReleaseFacts icons={FACT_ICONS} facts={t.release.look.facts.map((fact) => ({ ...fact, text: fact.text.replace('{controls}', controls.join(' · ')) }))} />
    </section>
  );
};
