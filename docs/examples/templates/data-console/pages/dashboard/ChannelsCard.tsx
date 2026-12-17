import { useId, type CSSProperties } from 'react';
import { Card, MeterStack, MeterStackSegment, Skeleton, Text } from '@vega-ui/react';
import type { ChannelShare } from '../../data';
import { compactMoney, money, percent } from '../../format';
import { CardHeader } from '../../parts/CardHeader';

const placeholders = ['Online store', 'Marketplace', 'Wholesale', 'Retail'];

export function ChannelsCard({ channels }: { channels: ChannelShare[] | null }) {
  const titleId = useId();

  if (channels === null) {
    return (
      <Card size='sm' appearance='outline' aria-labelledby={titleId} aria-busy='true' className='dataConsoleCard dataConsoleChannels'>
        <CardHeader id={titleId} title='Revenue by channel' description={<Skeleton>$000,000 across 4 channels</Skeleton>} />
        <Skeleton className='dataConsoleMeterSkeleton' />
        <ul className='dataConsoleLegendList'>
          {placeholders.map((label) => (
            <li key={label}>
              <Text textStyle='body-sm'><Skeleton>{label}</Skeleton></Text>
              <Text textStyle='body-sm'><Skeleton>$00,000</Skeleton></Text>
            </li>
          ))}
        </ul>
      </Card>
    );
  }

  const total = channels.reduce((sum, channel) => sum + channel.value, 0);
  const share = (value: number) => (total === 0 ? 0 : value / total);

  return (
    <Card size='sm' appearance='outline' aria-labelledby={titleId} className='dataConsoleCard dataConsoleChannels'>
      <CardHeader
        id={titleId}
        title='Revenue by channel'
        description={total === 0 ? 'No sales in this period' : <><span className='dataConsoleNumeric'>{compactMoney.format(total)}</span> across {channels.length} channels</>}
      />
      <MeterStack aria-labelledby={titleId} max={total === 0 ? 1 : total} size='sm'>
        {channels.map((channel) => (
          <MeterStackSegment
            key={channel.id}
            value={channel.value}
            aria-label={channel.label}
            aria-valuetext={`${money.format(channel.value)}, ${percent.format(share(channel.value))}`}
            style={{ '--meter-stack-segment-color': channel.color } as CSSProperties}
          />
        ))}
      </MeterStack>
      <ul className='dataConsoleLegendList'>
        {channels.map((channel) => (
          <li key={channel.id}>
            <span className='dataConsoleLegendName'>
              <span aria-hidden='true' className='dataConsoleDot' style={{ background: channel.color }} />
              <Text textStyle='body-sm' className='dataConsoleTruncate'>{channel.label}</Text>
            </span>
            <Text textStyle='body-sm' className='dataConsoleNumeric dataConsoleMuted'>{percent.format(share(channel.value))}</Text>
            <Text textStyle='body-sm' className='dataConsoleNumeric dataConsoleLegendValue'>{compactMoney.format(channel.value)}</Text>
          </li>
        ))}
      </ul>
    </Card>
  );
}
