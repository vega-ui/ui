import {
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  SliderThumb,
  SliderThumbInput,
} from '@vega-ui/react';

export default function VerticalSlidersBesideAColorArea() {
  return (
    <ColorPicker defaultValue='#2563ebcc' alpha>
      <div style={{ display: 'flex', gap: 'var(--spacing-8)' }}>
        <ColorArea style={{ flexShrink: 0 }}>
          <ColorAreaThumb />
          <ColorAreaInput axis='x' aria-label='Saturation' />
          <ColorAreaInput axis='y' aria-label='Brightness' />
        </ColorArea>
        <ColorSlider channel='hue' orientation='vertical' size='lg'>
          <ColorSliderTrack />
          <SliderThumb>
            <SliderThumbInput aria-label='Hue' />
            <ColorSliderThumb />
          </SliderThumb>
        </ColorSlider>
        <ColorSlider channel='alpha' orientation='vertical' size='lg'>
          <ColorSliderTrack />
          <SliderThumb>
            <SliderThumbInput aria-label='Opacity' />
            <ColorSliderThumb />
          </SliderThumb>
        </ColorSlider>
      </div>
    </ColorPicker>
  );
}
