import { Skeleton, Text } from '@vega-ui/react';
import type { FleetProfile } from '../../lib/fleet';
import { useLive } from '../../lib/store';
import { decimal, percent } from '../../format';
import { history } from '../../parts/charts';
import { LineChart } from '../../parts/LineChart';

const usageWords = (value: number) => {
  if (value === 0) return 'Idle';
  if (value > 0.8) return 'Higher than usual';
  if (value < 0.3) return 'Plenty of room';
  return 'Within the usual range';
};

export function MetricCards({ profile }: { profile: FleetProfile | null }) {
  const { tick, connection } = useLive();

  if (profile === null) {
    return (
      <section aria-label='Fleet metrics' aria-busy='true' className='cloudConsoleMetrics'>
        {['CPU', 'Memory', 'Network'].map((title) => (
          <div key={title} className='cloudConsoleGroupedSection'>
            <Text textStyle='label' className='cloudConsoleMuted'>{title}</Text>
            <Skeleton className='cloudConsoleSparkSkeleton' />
          </div>
        ))}
      </section>
    );
  }

  const empty = profile.nodes === 0;
  const flat = history(1, 0, 0, 0).map(() => 0);
  const cpu = empty ? flat : history(profile.seed, tick, profile.cpu, 0.07);
  const memory = empty ? flat : history(profile.seed + 1, tick, profile.memory, 0.025);
  const scale = profile.nodes * 0.042;
  const network = empty ? flat : history(profile.seed + 2, tick, 0.55, 0.2).map((value) => value * scale);

  return (
    <section aria-label='Fleet metrics' className='cloudConsoleMetrics' data-stale={connection !== 'live' || undefined}>
      <div className='cloudConsoleGroupedSection'>
        <LineChart title='CPU' summary={usageWords(cpu[cpu.length - 1])} values={cpu} max={1} tone={cpu[cpu.length - 1] > 0.8 ? 'amber' : 'primary'} format={(value) => percent.format(value)} />
      </div>
      <div className='cloudConsoleGroupedSection'>
        <LineChart title='Memory' summary={usageWords(memory[memory.length - 1])} values={memory} max={1} tone={memory[memory.length - 1] > 0.8 ? 'amber' : 'primary'} format={(value) => percent.format(value)} />
      </div>
      <div className='cloudConsoleGroupedSection'>
        <LineChart title='Network' summary={empty ? 'No traffic' : 'Steady'} values={network} format={(value) => `${decimal.format(value)} Gbit/s`} />
      </div>
    </section>
  );
}
