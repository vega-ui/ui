import {
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  Label,
  SliderThumb,
  SliderThumbInput,
  type ColorSliderProps,
} from '@vega-ui/react';
import { useId } from 'react';

export function MyColorSlider({ id, ...props }: ColorSliderProps) {
  return (
    <ColorSlider {...props}>
      <ColorSliderTrack />
      <SliderThumb>
        <SliderThumbInput id={id} />
        <ColorSliderThumb />
      </SliderThumb>
    </ColorSlider>
  );
}

export default function Recipe() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-5)', width: '100%', maxWidth: 320 }}>
      <Label htmlFor={id}>Accent hue</Label>
      <MyColorSlider id={id} channel='hue' defaultValue='#5856d6' />
    </div>
  );
}
