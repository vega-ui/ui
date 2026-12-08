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

export default function ColorWithAlpha() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 280 }}>
      <Label htmlFor='backdrop-color'>Backdrop color</Label>
      <ColorField alpha defaultValue='#0f172a99'>
        <Popover role='dialog' placement='bottom-start'>
          <PopoverTrigger asChild>
            <ColorFieldTrigger square aria-label='Choose backdrop color'>
              <ColorSwatch size='xs' />
            </ColorFieldTrigger>
          </PopoverTrigger>
          <PopoverContent aria-label='Choose backdrop color'>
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
              <ColorSlider channel='alpha'>
                <ColorSliderTrack />
                <SliderThumb>
                  <SliderThumbInput aria-label='Opacity' />
                  <ColorSliderThumb />
                </SliderThumb>
              </ColorSlider>
            </div>
          </PopoverContent>
        </Popover>
        <ColorFieldInput id='backdrop-color' placeholder='#rrggbbaa' aria-describedby='backdrop-color-hint' />
      </ColorField>
      <HelperText id='backdrop-color-hint'>Eight hex digits, the last two the opacity. Six digits are opaque.</HelperText>
    </div>
  );
}
