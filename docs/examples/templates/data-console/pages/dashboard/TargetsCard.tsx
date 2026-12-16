import { useId } from 'react';
import { Card, Meter, MeterTrack, Skeleton, Text } from '@vega-ui/react';
import type { Target } from '../../data';
import { formatCompact } from '../../format';
import { CardHeader } from '../../parts/CardHeader';

function TargetMeter({ target }: { target: Target }) {
  const labelId = useId();
  const reached = target.value >= target.goal;
  const valueText = `${formatCompact(target.value, target.format)} of ${formatCompact(target.goal, target.format)}`;

  return (
    <div className='dataConsoleTarget'>
      <div className='dataConsoleTargetRow'>
        <Text id={labelId} textStyle='body-sm' className='dataConsoleTruncate'>{target.label}</Text>
        <Text textStyle='body-sm' className='dataConsoleNumeric dataConsoleMuted dataConsoleNoWrap'>
          {valueText}{reached ? ' · reached' : ''}
        </Text>
      </div>
      <Meter
        aria-labelledby={labelId}
        aria-valuetext={valueText}
        size='sm'
        value={Math.min(target.value, target.goal)}
        max={target.goal}
        low={target.goal * 0.5}
        high={target.goal * 0.8}
        optimum={target.goal}
      >
        <MeterTrack />
      </Meter>
    </div>
  );
}

const placeholders = ['Monthly revenue', 'Orders shipped on time', 'New customers'];

export function TargetsCard({ targets }: { targets: Target[] | null }) {
  const titleId = useId();

  return (
    <Card size='sm' appearance='outline' aria-labelledby={titleId} aria-busy={targets === null || undefined} className='dataConsoleCard dataConsoleTargets'>
      <CardHeader id={titleId} title='Targets' description='This month, against the plan' />
      {targets === null && placeholders.map((label) => (
        <div key={label} className='dataConsoleTarget'>
          <div className='dataConsoleTargetRow'>
            <Text textStyle='body-sm'><Skeleton>{label}</Skeleton></Text>
            <Text textStyle='body-sm'><Skeleton>$000K of $000K</Skeleton></Text>
          </div>
          <Skeleton className='dataConsoleMeterSkeleton' />
        </div>
      ))}
      {targets !== null && targets.map((target) => <TargetMeter key={target.id} target={target} />)}
    </Card>
  );
}
