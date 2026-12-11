import { Meter, MeterTrack } from '@vega-ui/react';

export default function MinimalComposition() {
  return (
    <Meter value={0.72} aria-valuetext='72%' aria-label='Disk usage'>
      <MeterTrack />
    </Meter>
  );
}
