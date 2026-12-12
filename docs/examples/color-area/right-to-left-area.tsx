import { ColorArea, ColorAreaInput, ColorAreaThumb, ColorPicker, ColorSwatch, Text } from '@vega-ui/react';

export default function RightToLeftArea() {
  return (
    <ColorPicker defaultValue='#0ea5e9'>
      <div dir='rtl' lang='ar' role='group' aria-labelledby='rtl-accent' style={{ display: 'grid', gap: 'var(--spacing-6)', justifyItems: 'start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
          <ColorSwatch size='xs' />
          <Text id='rtl-accent' textStyle='label' style={{ fontWeight: 600 }}>لون التمييز</Text>
        </div>
        <ColorArea>
          <ColorAreaThumb />
          <ColorAreaInput axis='x' aria-label='التشبع' />
          <ColorAreaInput axis='y' aria-label='السطوع' />
        </ColorArea>
      </div>
    </ColorPicker>
  );
}
