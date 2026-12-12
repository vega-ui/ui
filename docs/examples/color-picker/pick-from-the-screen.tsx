import { useState, useSyncExternalStore } from 'react';
import {
  Button,
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  Icon,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';
import { PipetteIcon } from '@vega-ui/icons';

interface EyeDropperWindow extends Window {
  EyeDropper?: new () => { open(): Promise<{ sRGBHex: string }> }
}

const subscribe = () => () => {};

const hasEyeDropper = () => 'EyeDropper' in window;

export default function PickFromTheScreen() {
  const [color, setColor] = useState('#0ea5e9');
  const supported = useSyncExternalStore(subscribe, hasEyeDropper, () => false);

  const pick = async () => {
    const { EyeDropper } = window as EyeDropperWindow;
    if (!EyeDropper) return;

    const result = await new EyeDropper().open().catch(() => undefined);
    if (result) setColor(result.sRGBHex);
  };

  return (
    <ColorPicker value={color} onChangeValue={setColor}>
      <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: 224 }}>
        <ColorArea style={{ width: '100%' }}>
          <ColorAreaThumb />
          <ColorAreaInput axis='x' aria-label='Saturation' />
          <ColorAreaInput axis='y' aria-label='Brightness' />
        </ColorArea>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <ColorSwatch size='sm' />
          <ColorSlider channel='hue' style={{ flex: 1 }}>
            <ColorSliderTrack />
            <SliderThumb>
              <SliderThumbInput aria-label='Hue' />
              <ColorSliderThumb />
            </SliderThumb>
          </ColorSlider>
          <Button
            square
            size='sm'
            variant='secondary'
            appearance='transparent'
            disabled={!supported}
            aria-label='Pick a color from the screen'
            onClick={pick}
          >
            <Icon><PipetteIcon /></Icon>
          </Button>
        </div>
        <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>
          Value: <code>{color}</code>
        </Text>
      </div>
    </ColorPicker>
  );
}
