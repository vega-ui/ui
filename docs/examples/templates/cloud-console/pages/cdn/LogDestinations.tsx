import { useId } from 'react';
import { Card, Icon, Text } from '@vega-ui/react';
import { BoxIcon, RadioTowerIcon, WebhookIcon } from '@vega-ui/icons';
import type { ConfigTabProps, LogDestination } from '../../cdn';
import { CardHeader } from '../../parts/common';
import { SliderField, SwitchRow } from '../../parts/controls';

const kindIcons: Record<LogDestination['kind'], typeof BoxIcon> = { bucket: BoxIcon, stream: RadioTowerIcon, http: WebhookIcon };

const kindLabels: Record<LogDestination['kind'], string> = { bucket: 'Storage bucket', stream: 'Event stream', http: 'HTTPS endpoint' };

export function LogDestinations({ draft, onChange }: ConfigTabProps) {
  const id = useId();

  return (
    <Card size='sm' className='cloudConsoleCard cloudConsoleLogSettings' aria-labelledby={`${id}-title`}>
      <CardHeader id={`${id}-title`} title='Export' description='Where edge logs are delivered.' />
      <ul className='cloudConsoleDestinationList'>
        {draft.destinations.map((destination) => {
          const KindIcon = kindIcons[destination.kind];
          return (
            <li key={destination.id} className='cloudConsoleDestination'>
              <span className='cloudConsoleMarker' data-hue={destination.enabled ? 'primary' : undefined} aria-hidden='true'><Icon size='2xs'><KindIcon /></Icon></span>
              <SwitchRow
                label={kindLabels[destination.kind]}
                description={<span className='cloudConsoleBreak'>{destination.target}</span>}
                checked={destination.enabled}
                onChange={(enabled) => onChange({ destinations: draft.destinations.map((item) => (item.id === destination.id ? { ...item, enabled } : item)) })}
              />
            </li>
          );
        })}
      </ul>
      <SliderField label='Sampling rate' value={draft.sampling} min={1} max={100} format={(value) => `${value}%`} hint='Share of requests that are logged. Errors are always logged.' onChange={(sampling) => onChange({ sampling })} />
      <Text textStyle='caption' className='cloudConsoleMuted'>Live view above shows every request regardless of sampling.</Text>
    </Card>
  );
}
