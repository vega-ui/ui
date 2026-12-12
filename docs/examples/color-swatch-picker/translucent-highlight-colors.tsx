import { useState, type CSSProperties } from 'react';
import { ColorSwatchPicker, ColorSwatchPickerItem, Label, Text } from '@vega-ui/react';

const HIGHLIGHTS = [
  ['', 'No highlight'],
  ['#ffcc0066', 'Yellow highlight'],
  ['#34c75966', 'Green highlight'],
  ['#007aff4d', 'Blue highlight'],
  ['#ff2d554d', 'Pink highlight'],
  ['#af52de4d', 'Purple highlight'],
] as const;

export default function TranslucentHighlightColors() {
  const [highlight, setHighlight] = useState<string>(HIGHLIGHTS[1][0]);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 360 }}>
      <Text textStyle='body' style={{ lineHeight: 1.6 }}>
        The quarterly review moves to <mark style={{ background: highlight, color: 'inherit', borderRadius: 'var(--radius-1)', paddingInline: 'var(--spacing-1)' }}>Thursday, 14 May</mark>, right after the design sync.
      </Text>
      <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
        <Label id='highlight-color'>Highlight</Label>
        <ColorSwatchPicker aria-labelledby='highlight-color' name='highlight' size='sm' style={{ '--color-swatch-br-ratio': 0.25 } as CSSProperties} value={highlight} onChangeValue={setHighlight}>
          {HIGHLIGHTS.map(([color, name]) => <ColorSwatchPickerItem key={color} value={color} aria-label={name} />)}
        </ColorSwatchPicker>
      </div>
    </div>
  );
}
