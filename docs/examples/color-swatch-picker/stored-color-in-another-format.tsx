import { useState } from 'react';
import { ColorSwatchPicker, ColorSwatchPickerItem, Label, Text } from '@vega-ui/react';

const STORED_THEME_COLOR = '#FF9500';

const THEME_COLORS = [
  ['#ff3b30', 'Red'],
  ['#ff9500', 'Orange'],
  ['#34c759', 'Green'],
  ['#007aff', 'Blue'],
  ['#5856d6', 'Indigo'],
] as const;

export default function StoredColorInAnotherFormat() {
  const [themeColor, setThemeColor] = useState(STORED_THEME_COLOR);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 320 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
        <Label id='workspace-color'>Workspace color</Label>
        <ColorSwatchPicker aria-labelledby='workspace-color' name='workspaceColor' value={themeColor} onChangeValue={setThemeColor}>
          {THEME_COLORS.map(([color, name]) => <ColorSwatchPickerItem key={color} value={color} aria-label={name} />)}
        </ColorSwatchPicker>
      </div>
      <Text textStyle='body-sm' aria-live='polite' style={{ color: 'var(--label-secondary)' }}>
        Stored: <code>{STORED_THEME_COLOR}</code> · Value: <code>{themeColor}</code>
      </Text>
    </div>
  );
}
