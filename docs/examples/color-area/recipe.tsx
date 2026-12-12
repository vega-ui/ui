import { ColorArea, ColorAreaInput, ColorAreaThumb, Text, type ColorAreaProps } from '@vega-ui/react';

interface MyColorAreaProps extends ColorAreaProps {
  saturationLabel: string
  brightnessLabel: string
}

export function MyColorArea({ saturationLabel, brightnessLabel, ...props }: MyColorAreaProps) {
  return (
    <ColorArea {...props}>
      <ColorAreaThumb />
      <ColorAreaInput axis='x' aria-label={saturationLabel} />
      <ColorAreaInput axis='y' aria-label={brightnessLabel} />
    </ColorArea>
  );
}

export default function Recipe() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', justifyItems: 'start' }}>
      <Text id='highlight-shade' textStyle='label' style={{ fontWeight: 600 }}>Highlight shade</Text>
      <MyColorArea
        role='group'
        aria-labelledby='highlight-shade'
        defaultValue='#f59e0b'
        saturationLabel='Saturation'
        brightnessLabel='Brightness'
      />
    </div>
  );
}
