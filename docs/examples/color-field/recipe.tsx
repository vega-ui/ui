import { useId } from 'react';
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
  Popover,
  PopoverContent,
  PopoverTrigger,
  SliderThumb,
  SliderThumbInput,
  type ColorFieldProps,
} from '@vega-ui/react';

interface MyColorFieldProps extends ColorFieldProps {
  name?: string
  placeholder?: string
  pickerLabel: string
  saturationLabel: string
  brightnessLabel: string
  hueLabel: string
}

export function MyColorField({ id, name, placeholder, pickerLabel, saturationLabel, brightnessLabel, hueLabel, ...props }: MyColorFieldProps) {
  return (
    <ColorField {...props}>
      <Popover placement='bottom-start'>
        <PopoverTrigger asChild>
          <ColorFieldTrigger square aria-label={pickerLabel}>
            <ColorSwatch size='xs' />
          </ColorFieldTrigger>
        </PopoverTrigger>
        <PopoverContent role='dialog' aria-label={pickerLabel}>
          <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: 224 }}>
            <ColorArea style={{ width: '100%' }}>
              <ColorAreaThumb />
              <ColorAreaInput axis='x' aria-label={saturationLabel} />
              <ColorAreaInput axis='y' aria-label={brightnessLabel} />
            </ColorArea>
            <ColorSlider channel='hue'>
              <ColorSliderTrack />
              <SliderThumb>
                <SliderThumbInput aria-label={hueLabel} />
                <ColorSliderThumb />
              </SliderThumb>
            </ColorSlider>
          </div>
        </PopoverContent>
      </Popover>
      <ColorFieldInput id={id} name={name} placeholder={placeholder} />
    </ColorField>
  );
}

export default function Recipe() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 240 }}>
      <Label htmlFor={id}>Link color</Label>
      <MyColorField
        id={id}
        name='linkColor'
        defaultValue='#0a84ff'
        placeholder='#rrggbb'
        pickerLabel='Choose link color'
        saturationLabel='Saturation'
        brightnessLabel='Brightness'
        hueLabel='Hue'
      />
    </div>
  );
}
