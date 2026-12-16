import { useId, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { Card, Skeleton, Text } from '@vega-ui/react';
import { fromIsoDate, type DayPoint } from '../../data';
import { compactMoney, money, shortDate, weekdayDate } from '../../format';
import { CardHeader } from '../../parts/CardHeader';

const getNiceMax = (value: number) => {
  if (value <= 0) return 30_000;

  const magnitude = 10 ** Math.floor(Math.log10(value));
  const steps = [1, 1.5, 2, 3, 5, 7.5, 10];
  const step = steps.find((candidate) => candidate * magnitude >= value) ?? 10;

  return step * magnitude;
};

const formatDay = (iso: string) => shortDate.format(fromIsoDate(iso));

function Legend() {
  return (
    <div className='dataConsoleLegend' aria-hidden='true'>
      <span className='dataConsoleLegendItem'><span className='dataConsoleSwatch' data-series='current' />This period</span>
      <span className='dataConsoleLegendItem'><span className='dataConsoleSwatch' data-series='previous' />Previous</span>
    </div>
  );
}

function ChartFrame({ max, children, dates }: { max: number, children: ReactNode, dates: string[] }) {
  const ticks = [max, (max * 2) / 3, max / 3, 0];

  return (
    <div className='dataConsoleChart'>
      <div className='dataConsoleChartAxis' aria-hidden='true'>
        {ticks.map((tick) => <Text key={tick} textStyle='caption' className='dataConsoleNumeric'>{compactMoney.format(tick)}</Text>)}
      </div>
      <div className='dataConsoleChartPlot'>{children}</div>
      <div className='dataConsoleChartDates' aria-hidden='true'>
        {dates.map((date, index) => <Text key={`${date}-${index}`} textStyle='caption'>{date}</Text>)}
      </div>
    </div>
  );
}

interface RevenueChartProps {
  series: DayPoint[] | null
}

export function RevenueChart({ series }: RevenueChartProps) {
  const titleId = useId();
  const [hovered, setHovered] = useState<number | null>(null);

  if (series === null) {
    return (
      <Card size='sm' appearance='outline' aria-labelledby={titleId} aria-busy='true' className='dataConsoleCard dataConsoleChartCard'>
        <CardHeader id={titleId} title='Revenue' description={<Skeleton>Total $000,000.00</Skeleton>} action={<Legend />} />
        <ChartFrame max={30_000} dates={['', '', '']}>
          <Skeleton className='dataConsoleChartSkeleton' />
        </ChartFrame>
      </Card>
    );
  }

  const total = series.reduce((sum, point) => sum + point.revenue, 0);
  const peak = Math.max(...series.map((point) => Math.max(point.revenue, point.previous)));
  const max = getNiceMax(peak);
  const empty = total === 0;
  const first = series[0];
  const last = series[series.length - 1];
  const middle = series[Math.floor(series.length / 2)];
  const point = hovered === null ? null : series[hovered];
  const best = series.reduce((result, item) => (item.revenue > result.revenue ? item : result), first);
  const line = series.map((item, index) => `${index + 0.5},${100 - (item.previous / max) * 100}`).join(' ');
  const summary = empty
    ? 'No revenue in this period.'
    : `Daily revenue from ${formatDay(first.date)} to ${formatDay(last.date)}. Total ${money.format(total)}. Best day ${formatDay(best.date)} with ${money.format(best.revenue)}.`;

  const onPointerOver = (event: PointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const index = target.dataset.index;
    if (index === undefined) return;

    setHovered(Number(index));
  };

  let description = <>Total <span className='dataConsoleNumeric'>{money.format(total)}</span></>;
  if (point !== null) {
    description = (
      <>
        {weekdayDate.format(fromIsoDate(point.date))} · <span className='dataConsoleNumeric'>{money.format(point.revenue)}</span>
        <span className='dataConsoleChartPrevious'> vs <span className='dataConsoleNumeric'>{money.format(point.previous)}</span></span>
      </>
    );
  }

  return (
    <Card size='sm' appearance='outline' aria-labelledby={titleId} className='dataConsoleCard dataConsoleChartCard'>
      <CardHeader id={titleId} title='Revenue' description={description} action={<Legend />} />
      <ChartFrame max={max} dates={[formatDay(first.date), formatDay(middle.date), formatDay(last.date)]}>
        <div
          role='img'
          aria-label={summary}
          className='dataConsoleBars'
          data-dense={series.length > 45 || undefined}
          onPointerOver={onPointerOver}
          onPointerLeave={() => setHovered(null)}
        >
          {series.map((item, index) => (
            <span
              key={item.date}
              data-index={index}
              data-active={hovered === index || undefined}
              className='dataConsoleBar'
              style={{ '--bar-value': item.revenue / max } as CSSProperties}
            />
          ))}
        </div>
        {!empty && (
          <svg className='dataConsoleLine' viewBox={`0 0 ${series.length} 100`} preserveAspectRatio='none' aria-hidden='true'>
            <polyline points={line} vectorEffect='non-scaling-stroke' />
          </svg>
        )}
        {empty && (
          <div className='dataConsoleChartEmpty'>
            <Text textStyle='label'>No revenue yet</Text>
            <Text textStyle='body-sm' className='dataConsoleMuted'>Daily revenue appears here after the first paid order.</Text>
          </div>
        )}
      </ChartFrame>
    </Card>
  );
}
