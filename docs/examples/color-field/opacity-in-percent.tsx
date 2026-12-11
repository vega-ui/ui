import { useState } from 'react';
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
  Label,
  NumberField,
  NumberFieldInput,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';
import { formatColor, parseColor } from '@vega-ui/utils';

export default function OpacityInPercent() {
  const [overlay, setOverlay] = useState('#00000066');
  const color = parseColor(overlay);
  const percent = color ? Math.round(color.alpha * 100) : NaN;

  const onChangePercent = (next: number) => {
    if (!color || Number.isNaN(next)) return;

    setOverlay(formatColor({ ...color, alpha: next / 100 }, { alpha: true }));
  };

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 280 }}>
      <div
        style={{
          position: 'relative',
          display: 'grid',
          alignContent: 'end',
          blockSize: 120,
          padding: 'var(--spacing-6)',
          borderRadius: 'var(--radius-4)',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #fbbf24, #f472b6 45%, #60a5fa)',
        }}
      >
        <div style={{ position: 'absolute', inset: 0, background: overlay === '' ? 'transparent' : overlay }} />
        <Text size={4} fontWeight={600} style={{ position: 'relative', color: '#ffffff' }}>Summer collection</Text>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor='overlay-color'>Image overlay</Label>
        <div style={{ display: 'flex', gap: 'var(--spacing-4)' }}>
          <ColorField alpha value={overlay} onChangeValue={setOverlay} style={{ flex: 1, minWidth: 0 }}>
            <Popover placement='bottom-start'>
              <PopoverTrigger asChild>
                <ColorFieldTrigger square aria-label='Choose overlay color'>
                  <ColorSwatch size='xs' />
                </ColorFieldTrigger>
              </PopoverTrigger>
              <PopoverContent role='dialog' aria-label='Choose overlay color'>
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
            <ColorFieldInput id='overlay-color' placeholder='#rrggbbaa' />
          </ColorField>
          <NumberField
            min={0}
            max={100}
            maximumFractionDigits={0}
            value={percent}
            onChangeValue={onChangePercent}
            disabled={!color}
            style={{ flexShrink: 0, width: 96 }}
          >
            <NumberFieldInput aria-label='Overlay opacity' style={{ textAlign: 'end', paddingInlineEnd: 'var(--spacing-1)' }} />
            <Text size={3} aria-hidden style={{ flexShrink: 0, paddingInlineEnd: 'var(--spacing-12)', color: 'var(--label-secondary)' }}>%</Text>
          </NumberField>
        </div>
      </div>
    </div>
  );
}
