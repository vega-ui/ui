import { ColorSlider, ColorSliderThumb, ColorSliderTrack, SliderThumb, SliderThumbInput } from '@vega-ui/react';

export default function MinimalComposition() {
  return (
    <ColorSlider channel='hue' defaultValue='#3b82f6' style={{ width: '100%', maxWidth: 320 }}>
      <ColorSliderTrack />
      <SliderThumb>
        <SliderThumbInput aria-label='Hue' />
        <ColorSliderThumb />
      </SliderThumb>
    </ColorSlider>
  );
}
