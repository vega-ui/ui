import { useId, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { Text } from '@vega-ui/react';

interface LineChartProps {
  title: string
  summary: ReactNode
  values: number[]
  max?: number
  tone?: 'primary' | 'red' | 'amber' | 'purple'
  format(value: number): string
  timeLabel?(stepsAgo: number): string
  className?: string
}

const secondsAgo = (stepsAgo: number) => (stepsAgo === 0 ? 'Now' : `${stepsAgo} s ago`);

export function LineChart({ title, summary, values, max, tone = 'primary', format, timeLabel = secondsAgo, className = '' }: LineChartProps) {
  const [index, setIndex] = useState<number | null>(null);
  const gradientId = useId();
  const last = values.length - 1;
  const ceiling = max ?? Math.max(...values, 0) * 1.15;
  const top = ceiling === 0 ? 1 : ceiling;
  const xOf = (position: number) => (position / last) * 100;
  const yOf = (value: number) => 96 - Math.min(1, Math.max(0, value / top)) * 88;
  const points = values.map((value, position) => `${xOf(position)},${yOf(value)}`).join(' ');
  const shown = index ?? last;
  const gridlines = [0.75, 0.5, 0.25].map((fraction) => yOf(top * fraction));
  const readout = `${format(values[shown])}, ${timeLabel(last - shown).toLowerCase()}`;

  const scrub = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - box.left) / box.width;
    setIndex(Math.round(Math.min(1, Math.max(0, ratio)) * last));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 };
    if (event.key === 'Home') {
      event.preventDefault();
      setIndex(0);
      return;
    }
    if (event.key === 'End') {
      event.preventDefault();
      setIndex(last);
      return;
    }
    if (event.key === 'Escape') {
      setIndex(null);
      return;
    }
    const step = steps[event.key];
    if (step === undefined) return;
    event.preventDefault();
    setIndex(Math.min(last, Math.max(0, shown + step)));
  };

  return (
    <div className={`cloudConsoleLineChart ${className}`} data-hue={tone}>
      <div className='cloudConsoleLineChartHead'>
        <Text textStyle='label-sm' className='cloudConsoleMuted'>{title}</Text>
        {index === null
          ? <Text textStyle='label' className='cloudConsoleLineChartSummary'>{summary}</Text>
          : (
              <Text textStyle='label' className='cloudConsoleLineChartSummary cloudConsoleNumeric'>
                {format(values[index])}
                <span className='cloudConsoleMuted'> · {timeLabel(last - index)}</span>
              </Text>
            )}
      </div>
      <div
        role='slider'
        tabIndex={0}
        aria-label={title}
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={shown}
        aria-valuetext={readout}
        className='cloudConsoleLineChartPlot'
        onPointerMove={scrub}
        onPointerDown={scrub}
        onPointerLeave={() => setIndex(null)}
        onBlur={() => setIndex(null)}
        onKeyDown={onKeyDown}
      >
        <svg viewBox='0 0 100 100' preserveAspectRatio='none' aria-hidden='true'>
          <defs>
            <linearGradient id={gradientId} x1='0' y1='0' x2='0' y2='1'>
              <stop offset='0' className='cloudConsoleAreaTop' />
              <stop offset='1' className='cloudConsoleAreaBottom' />
            </linearGradient>
          </defs>
          {gridlines.map((y) => <line key={y} x1='0' x2='100' y1={y} y2={y} className='cloudConsoleLineChartGrid' vectorEffect='non-scaling-stroke' />)}
          <polygon points={`0,100 ${points} 100,100`} fill={`url(#${gradientId})`} />
          <polyline points={points} className='cloudConsoleLineChartLine' vectorEffect='non-scaling-stroke' />
        </svg>
        {index !== null && <span className='cloudConsoleLineChartCursor' style={{ '--x': `${xOf(index)}%` } as CSSProperties} aria-hidden='true' />}
        {index !== null && (
          <span className='cloudConsoleLineChartMarker' style={{ '--x': `${xOf(index)}%`, '--y': `${yOf(values[index])}%` } as CSSProperties} aria-hidden='true' />
        )}
      </div>
    </div>
  );
}
