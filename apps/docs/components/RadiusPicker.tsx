'use client';

import type { CSSProperties } from 'react';
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem, SegmentedControlItemInput } from '@vega-ui/react';
import { useRootAttribute } from '@/hooks/useRootAttribute';
import { RADII, RADIUS_VALUES } from '@/lib/theme';
import { useDictionary } from './LocaleProvider';
import styles from './RadiusPicker.module.css';

interface RadiusPickerProps {
  name?: string
  value?: string
  onChangeValue?(radius: string): void
}

export const RadiusPicker = ({ name = 'radius', value, onChangeValue }: RadiusPickerProps) => {
  const t = useDictionary();
  const rootRadius = useRootAttribute('data-radius') ?? 'default';
  const radius = value ?? rootRadius;

  const choose = (step: string) => {
    if (onChangeValue) return onChangeValue(step);

    document.documentElement.dataset.radius = step;
    localStorage.setItem('radius', step);
  };

  return (
    <SegmentedControl
      size='sm'
      variant='secondary'
      name={name}
      aria-label={t.settings.radius}
      value={radius}
      onChangeValue={choose}
      className={styles.control}
    >
      {RADII.map((step) => (
        <SegmentedControlItem key={step} value={step}>
          <SegmentedControlItemInput aria-label={t.radii[step]} />
          <span className={styles.glyph} style={{ '--glyph-radius': `${RADIUS_VALUES[step] * 1.5}px` } as CSSProperties} />
        </SegmentedControlItem>
      ))}
      <SegmentedControlIndicator />
    </SegmentedControl>
  );
};
