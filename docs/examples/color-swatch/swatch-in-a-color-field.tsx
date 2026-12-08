import {
  ColorField,
  ColorFieldInput,
  ColorSwatch,
  HelperText,
  Label,
} from '@vega-ui/react';

export default function SwatchInAColorField() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 240 }}>
      <Label htmlFor='link-color'>Link color</Label>
      <ColorField defaultValue='#0a84ff'>
        <ColorSwatch size='xs' style={{ marginInlineStart: 'var(--spacing-6)' }} />
        <ColorFieldInput id='link-color' placeholder='#rrggbb' aria-describedby='link-color-hint' />
      </ColorField>
      <HelperText id='link-color-hint'>Six hex digits, like #0a84ff.</HelperText>
    </div>
  );
}
