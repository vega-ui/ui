import { ColorSwatchPicker, ColorSwatchPickerItem } from '@vega-ui/react';

export default function MinimalComposition() {
  return (
    <ColorSwatchPicker aria-label='Accent color' name='accent' defaultValue='#007aff'>
      <ColorSwatchPickerItem value='#ff3b30' aria-label='Red' />
      <ColorSwatchPickerItem value='#ff9500' aria-label='Orange' />
      <ColorSwatchPickerItem value='#34c759' aria-label='Green' />
      <ColorSwatchPickerItem value='#007aff' aria-label='Blue' />
      <ColorSwatchPickerItem value='#af52de' aria-label='Purple' />
    </ColorSwatchPicker>
  );
}
