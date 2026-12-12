import { useState } from 'react';
import {
  Button,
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
  Popover,
  PopoverContent,
  PopoverTrigger,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';
import { formatColor, getReadableColor, parseColor } from '@vega-ui/utils';

const BRAND = '#5b5bd6';

const readableOn = (color: string) => {
  const background = parseColor(color);
  if (!background) return 'var(--label-primary)';

  return formatColor(getReadableColor(background));
};

export default function BrandColorPreview() {
  const [brand, setBrand] = useState(BRAND);
  const shown = brand === '' ? 'var(--fills-secondary)' : brand;

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 280 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor='preview-brand'>Brand color</Label>
        <ColorField value={brand} onChangeValue={setBrand}>
          <Popover placement='bottom-start'>
            <PopoverTrigger asChild>
              <ColorFieldTrigger square aria-label='Choose brand color'>
                <ColorSwatch size='xs' />
              </ColorFieldTrigger>
            </PopoverTrigger>
            <PopoverContent role='dialog' aria-label='Choose brand color'>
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
          <ColorFieldInput id='preview-brand' placeholder='#rrggbb' />
        </ColorField>
      </div>
      <div
        style={{
          display: 'grid',
          placeItems: 'center',
          blockSize: 64,
          borderRadius: 'var(--radius-4)',
          background: shown,
          color: readableOn(brand),
        }}
      >
        <Text textStyle='title-sm' style={{ color: 'inherit' }}>Start free trial</Text>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-4)' }}>
        <Text textStyle='body-sm' aria-live='polite' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>
          {brand === '' ? 'No complete color' : <>Value: <code>{brand}</code></>}
        </Text>
        <Button size='sm' variant='secondary' appearance='ghost' disabled={brand === BRAND} onClick={() => setBrand(BRAND)}>
          Reset
        </Button>
      </div>
    </div>
  );
}
