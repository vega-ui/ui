import { ColorArea, ColorAreaInput, ColorAreaThumb } from '@vega-ui/react';

export default function MinimalComposition() {
  return (
    <ColorArea defaultValue='#3b82f6'>
      <ColorAreaThumb />
      <ColorAreaInput axis='x' aria-label='Saturation' />
      <ColorAreaInput axis='y' aria-label='Brightness' />
    </ColorArea>
  );
}
