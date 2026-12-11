import {
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorField,
  ColorFieldInput,
  ColorFieldTrigger,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  HelperText,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SliderThumb,
  SliderThumbInput,
} from '@vega-ui/react';

export default function ReadOnlyColor() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 280 }}>
      <Label htmlFor='organization-brand'>Organization brand</Label>
      <ColorField readOnly defaultValue='#e11d48'>
        <Popover placement='bottom-start'>
          <PopoverTrigger asChild>
            <ColorFieldTrigger square aria-label='Show organization brand'>
              <ColorSwatch size='xs' />
            </ColorFieldTrigger>
          </PopoverTrigger>
          <PopoverContent role='dialog' aria-label='Organization brand'>
            <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: 224 }}>
              <ColorArea style={{ width: '100%' }}>
                <ColorAreaThumb />
                <ColorAreaInput axis='x' aria-label='Saturation' />
                <ColorAreaInput axis='y' aria-label='Brightness' />
              </ColorArea>
              <ColorSlider channel='hue'>
                <ColorSliderTrack />
                <SliderThumb>
                  <SliderThumbInput aria-label='Hue' />
                  <ColorSliderThumb />
                </SliderThumb>
              </ColorSlider>
            </div>
          </PopoverContent>
        </Popover>
        <ColorFieldInput id='organization-brand' name='organizationBrand' aria-describedby='organization-brand-hint' />
      </ColorField>
      <HelperText id='organization-brand-hint'>Set by your organization admin. It is still submitted with the form.</HelperText>
    </div>
  );
}
