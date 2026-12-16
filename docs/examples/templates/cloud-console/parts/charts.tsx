import { useId, type CSSProperties } from 'react';
import { Meter, MeterTrack } from '@vega-ui/react';
import { wave } from '../data';

export const HISTORY = 60;

export const history = (seed: number, tick: number, base: number, spread: number) => (
  Array.from({ length: HISTORY + 2 }, (_, index) => wave(seed, tick - HISTORY - 1 + index, base, spread))
);

const toPoints = (values: number[], max: number) => values.map((value, index) => `${index - 1},${100 - Math.min(1, value / max) * 96}`).join(' ');

interface SparklineProps {
  series: number[][]
  tick: number
  label: string
  max?: number
  className?: string
}

export function Sparkline({ series, tick, label, max = 1, className }: SparklineProps) {
  const width = series[0].length - 2;
  const gradientId = useId();

  return (
    <svg viewBox={`0 0 ${width} 100`} preserveAspectRatio='none' role='img' aria-label={label} className={`cloudConsoleSpark ${className ?? ''}`}>
      <defs>
        <linearGradient id={gradientId} x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0' className='cloudConsoleAreaTop' />
          <stop offset='1' className='cloudConsoleAreaBottom' />
        </linearGradient>
      </defs>
      <g key={tick} className='cloudConsoleSparkSlide' style={{ '--spark-step': 1 } as CSSProperties}>
        {series.map((values, index) => {
          const line = toPoints(values, max);
          return (
            <g key={index} data-series={index}>
              {index === 0 && <polygon fill={`url(#${gradientId})`} points={`-1,100 ${line} ${width + 1},100`} />}
              <polyline className='cloudConsoleSparkLine' points={line} vectorEffect='non-scaling-stroke' />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

export const levelOf = (value: number) => {
  if (value >= 0.85) return 'critical';
  if (value >= 0.7) return 'warning';
  return 'healthy';
};

interface GaugeProps {
  value: number
  label: string
}

export function Gauge({ value, label }: GaugeProps) {
  const arc = 'M 8 56 A 48 48 0 0 1 104 56';

  return (
    <svg viewBox='0 0 112 62' role='img' aria-label={label} className='cloudConsoleGauge'>
      <path d={arc} pathLength={100} className='cloudConsoleGaugeTrack' />
      <path d={arc} pathLength={100} className='cloudConsoleGaugeValue' data-health={levelOf(value)} style={{ strokeDashoffset: 100 - value * 100 }} />
    </svg>
  );
}

interface UsageMeterProps {
  value: number
  label: string
}

export function UsageMeter({ value, label }: UsageMeterProps) {
  const rounded = Math.round(value * 100);

  return (
    <div className='cloudConsoleUsage'>
      <Meter size='sm' value={rounded} max={100} low={70} high={85} optimum={0} aria-label={label} aria-valuetext={`${rounded}%`} className='cloudConsoleUsageMeter'>
        <MeterTrack />
      </Meter>
      <span className='cloudConsoleNumeric cloudConsoleUsageValue'>{rounded}%</span>
    </div>
  );
}
