import { useState } from 'react';
import {
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  Label,
  SliderThumb,
  SliderThumbInput,
  Switch,
  SwitchIndicator,
  SwitchInput,
} from '@vega-ui/react';

export default function LockedThemeColor() {
  const [followSystem, setFollowSystem] = useState(true);

  return (
    <ColorPicker defaultValue='#007aff'>
      <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 240 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-8)' }}>
          <Label htmlFor='follow-system'>Use system accent</Label>
          <Switch style={{ flexShrink: 0 }}>
            <SwitchInput id='follow-system' checked={followSystem} onChange={(event) => setFollowSystem(event.currentTarget.checked)} />
            <SwitchIndicator />
          </Switch>
        </div>
        <ColorArea disabled={followSystem} style={{ width: '100%' }}>
          <ColorAreaThumb />
          <ColorAreaInput axis='x' aria-label='Saturation' />
          <ColorAreaInput axis='y' aria-label='Brightness' />
        </ColorArea>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <ColorSwatch size='sm' />
          <ColorSlider channel='hue' disabled={followSystem} style={{ flex: 1 }}>
            <ColorSliderTrack />
            <SliderThumb>
              <SliderThumbInput aria-label='Hue' />
              <ColorSliderThumb />
            </SliderThumb>
          </ColorSlider>
        </div>
      </div>
    </ColorPicker>
  );
}
