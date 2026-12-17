import { useId } from 'react';
import { Card, Skeleton, Text } from '@vega-ui/react';
import { getFleetEvent, type Cluster } from '../../data';
import { useLive } from '../../lib/store';
import { clockTime } from '../../format';
import { CardHeader, Dot } from '../../parts/common';

const VISIBLE = 9;

interface EventsCardProps {
  clusters: Cluster[] | null
  origin: number
}

export function EventsCard({ clusters, origin }: EventsCardProps) {
  const titleId = useId();
  const { tick, connection } = useLive();

  if (clusters === null) {
    return (
      <Card size='sm' aria-labelledby={titleId} aria-busy='true' className='cloudConsoleCard cloudConsoleEvents'>
        <CardHeader id={titleId} title='Events' description='Streaming from all clusters' />
        <ul className='cloudConsoleEventList'>
          {Array.from({ length: VISIBLE }, (_, index) => (
            <li key={index} className='cloudConsoleEvent'>
              <Skeleton className='cloudConsoleDotSkeleton' />
              <Text textStyle='body-sm'><Skeleton>prod-api scaled api-gateway to 8</Skeleton></Text>
              <Text textStyle='caption'><Skeleton>00:00:00</Skeleton></Text>
            </li>
          ))}
        </ul>
      </Card>
    );
  }

  const latest = 24 + Math.floor(tick / 3);
  const events = clusters.length === 0
    ? []
    : Array.from({ length: VISIBLE }, (_, index) => getFleetEvent(clusters, latest - index, origin));

  return (
    <Card size='sm' aria-labelledby={titleId} className='cloudConsoleCard cloudConsoleEvents' data-stale={connection !== 'live' || undefined}>
      <CardHeader id={titleId} title='Events' description={connection === 'live' ? 'Streaming from all clusters' : 'Stream paused'} />
      {events.length === 0 && <Text textStyle='body-sm' className='cloudConsoleMuted cloudConsoleCardEmpty'>Events appear here as soon as a cluster is running.</Text>}
      <ol className='cloudConsoleEventList' aria-live='off'>
        {events.map((event) => (
          <li key={event.index} className='cloudConsoleEvent'>
            <Dot health={event.tone} />
            <Text textStyle='body-sm' className='cloudConsoleTruncate'>
              <span className='cloudConsoleEventCluster'>{event.cluster}</span> {event.text}
            </Text>
            <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>{clockTime.format(event.time)}</Text>
          </li>
        ))}
      </ol>
    </Card>
  );
}
