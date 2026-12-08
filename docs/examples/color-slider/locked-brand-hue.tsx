import {
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  HelperText,
  Label,
  SliderThumb,
  SliderThumbInput,
} from '@vega-ui/react';

export default function LockedBrandHue() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', width: '100%', maxWidth: 320 }}>
      <Label htmlFor='brand-hue'>Brand hue</Label>
      <ColorSlider channel='hue' defaultValue='#34c759' disabled>
        <ColorSliderTrack />
        <SliderThumb>
          <SliderThumbInput id='brand-hue' aria-describedby='brand-hue-hint' />
          <ColorSliderThumb />
        </SliderThumb>
      </ColorSlider>
      <HelperText id='brand-hue-hint'>Set by your organization. Ask an admin to change it.</HelperText>
    </div>
  );
}
