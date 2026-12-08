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
  Popover,
  PopoverContent,
  PopoverTrigger,
  SliderThumb,
  SliderThumbInput,
} from '@vega-ui/react';

export default function MinimalComposition() {
  return (
    <ColorField defaultValue='#3b82f6' style={{ width: '100%', maxWidth: 240 }}>
      <Popover role='dialog' placement='bottom-start'>
        <PopoverTrigger asChild>
          <ColorFieldTrigger square aria-label='Choose brand color'>
            <ColorSwatch size='xs' />
          </ColorFieldTrigger>
        </PopoverTrigger>
        <PopoverContent aria-label='Choose brand color'>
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
      <ColorFieldInput aria-label='Brand color' placeholder='#rrggbb' />
    </ColorField>
  );
}
