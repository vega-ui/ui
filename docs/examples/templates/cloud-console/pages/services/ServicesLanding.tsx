import { useId, useState, type MouseEvent, type ReactNode } from 'react';
import { Button, Heading, Icon, Skeleton, Text } from '@vega-ui/react';
import { ChevronRightIcon, GlobeIcon, RotateCcwIcon, ServerIcon, SparklesIcon, WandSparklesIcon } from '@vega-ui/icons';
import { endpointLive, gpuHoursToday, type AiData } from '../../ai';
import { trafficOf, type Distribution } from '../../cdn';
import { wave, type Cluster } from '../../data';
import { useConsole, type CreateKind } from '../../lib/context';
import { useLive } from '../../lib/store';
import { hashOf } from '../../lib/useHashRoute';
import type { ServiceType } from '../../lib/services';
import { compactCount, compactMoney, count, percent } from '../../format';
import { Dot } from '../../parts/common';
import { Segmented } from '../../parts/controls';
import { LineChart } from '../../parts/LineChart';
import { byAttention, type ServiceRow } from './model';

type Period = '24h' | '7d' | '30d';

interface Failure {
  message: string
  retry(): void
}

interface TypeCardProps {
  title: string
  noun: string
  icon: ReactNode
  description: string
  type: ServiceType
  create: CreateKind
  rows: ServiceRow[]
  loading: boolean
  error?: Failure
  metric: { label: string, value: number }
}

const periodLabels: Record<Period, string> = { '24h': '24h', '7d': '7d', '30d': '30d' };

const periods: Record<Period, { points: number, seed: number, label(stepsAgo: number): string }> = {
  '24h': { points: 24, seed: 0, label: (stepsAgo) => (stepsAgo === 0 ? 'Now' : `${stepsAgo} h ago`) },
  '7d': { points: 28, seed: 101, label: (stepsAgo) => (stepsAgo === 0 ? 'Now' : `${stepsAgo * 6} h ago`) },
  '30d': { points: 30, seed: 211, label: (stepsAgo) => (stepsAgo === 0 ? 'Today' : `${stepsAgo} d ago`) },
};

const amount = (value: number) => (value >= 10_000 ? compactCount.format(value) : count.format(value));

const breakdownOf = (rows: ServiceRow[]) => {
  const groups = new Map<string, { row: ServiceRow, total: number }>();
  for (const row of [...rows].sort(byAttention)) {
    const group = groups.get(row.status);
    if (group) group.total += 1;
    else groups.set(row.status, { row, total: 1 });
  }
  return [...groups.values()];
};

function TypeCard({ title, noun, icon, description, type, create: kind, rows, loading, error, metric }: TypeCardProps) {
  const { navigate, create } = useConsole();
  const titleId = useId();
  const empty = !loading && error === undefined && rows.length === 0;
  const listRoute = { page: 'services' as const, filter: type };

  const open = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    navigate(listRoute);
  };

  return (
    <article className='cloudConsoleCard cloudConsoleTypeCard' aria-labelledby={titleId} aria-busy={loading || undefined}>
      <div className='cloudConsoleSpread'>
        <div className='cloudConsoleRow cloudConsoleShrink'>
          <span className='cloudConsoleMarker cloudConsoleTypeMarker' aria-hidden='true'><Icon size='xs'>{icon}</Icon></span>
          <Heading id={titleId} as='h2' textStyle='label' className='cloudConsoleTruncate'>{title}</Heading>
        </div>
        <Button size='sm' variant='primary' appearance={empty ? undefined : 'ghost'} className='cloudConsoleTypeAction' onClick={() => create(kind)}>New</Button>
      </div>
      {loading && (
        <div className='cloudConsoleStack' aria-hidden='true'>
          <Text textStyle='title'><Skeleton>12 clusters</Skeleton></Text>
          <Text textStyle='caption'><Skeleton>9 running · 2 need attention</Skeleton></Text>
        </div>
      )}
      {error && (
        <div className='cloudConsoleStack cloudConsoleTypeError' role='alert'>
          <Text textStyle='body-sm' className='cloudConsoleDangerText'>{error.message}</Text>
          <Button size='sm' variant='secondary' appearance='ghost' className='cloudConsoleSelfStart cloudConsoleTypeAction' onClick={error.retry}>
            <Icon size='sm'><RotateCcwIcon /></Icon>
            Retry
          </Button>
        </div>
      )}
      {empty && (
        <div className='cloudConsoleStack'>
          <Text textStyle='title' className='cloudConsoleMuted'>No {noun}s yet</Text>
          <Text textStyle='caption' className='cloudConsoleMuted'>{description}</Text>
        </div>
      )}
      {!loading && error === undefined && rows.length > 0 && (
        <>
          <Text textStyle='title' className='cloudConsoleNumeric'>{amount(rows.length)} {rows.length === 1 ? noun : `${noun}s`}</Text>
          <ul className='cloudConsoleTypeBreakdown' aria-label={`${title} by status`}>
            {breakdownOf(rows).map(({ row, total }) => (
              <li key={row.status}>
                <Dot health={row.health} />
                <Text textStyle='caption'>{row.status}</Text>
                <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>{amount(total)}</Text>
              </li>
            ))}
          </ul>
          <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>
            <span className='cloudConsoleTypeMetric'>{compactCount.format(metric.value)}</span> {metric.label}
          </Text>
        </>
      )}
      <a href={hashOf(listRoute)} className='cloudConsoleTypeLink' onClick={open}>
        View all<span className='cloudConsoleVisuallyHidden'> {title.toLowerCase()}</span>
        <Icon size='xs'><ChevronRightIcon className='cloudConsoleDirectional' /></Icon>
      </a>
    </article>
  );
}

interface UsageChartsProps {
  clusters: Cluster[]
  distributions: Distribution[]
  ai: AiData | null
  loading: boolean
}

function UsageCharts({ clusters, distributions, ai, loading }: UsageChartsProps) {
  const { tick } = useLive();
  const [period, setPeriod] = useState<Period>('24h');
  const { points, seed, label } = periods[period];

  const series = (offset: number, now: number, spread: number) => Array.from({ length: points }, (_, index) => (now === 0 ? 0 : wave(offset + seed, index, 0.5, spread) * now * 2));
  const cpu = clusters.length === 0 ? 0 : clusters.reduce((sum, cluster) => sum + cluster.cpuBase, 0) / clusters.length;
  const requests = distributions.reduce((sum, distribution) => sum + trafficOf(distribution, tick).requests, 0);
  const tokens = (ai?.endpoints ?? []).reduce((sum, endpoint) => sum + endpointLive(endpoint, tick).tokens, 0);
  const spend = clusters.reduce((sum, cluster) => sum + cluster.monthlyCost, 0) / 730;

  return (
    <section className='cloudConsoleServiceGroup' aria-labelledby='services-usage-title'>
      <div className='cloudConsoleSpread'>
        <Heading id='services-usage-title' as='h2' textStyle='label' className='cloudConsoleGroupTitle'>Usage</Heading>
        <Segmented<Period> label='Period' visibleLabel={false} value={period} options={(Object.keys(periodLabels) as Period[]).map((value) => ({ value, label: periodLabels[value] }))} onChange={setPeriod} />
      </div>
      <div className='cloudConsoleUsageCharts' aria-busy={loading || undefined}>
        {loading ? ['CPU', 'Requests', 'Tokens', 'Spend'].map((title) => (
          <div key={title} className='cloudConsoleGroupedSection'>
            <Text textStyle='label' className='cloudConsoleMuted'>{title}</Text>
            <Skeleton className='cloudConsoleSparkSkeleton' />
          </div>
        )) : (
          <>
            <div className='cloudConsoleGroupedSection'>
              <LineChart title='Cluster CPU' summary={cpu === 0 ? 'No clusters' : 'Average across clusters'} values={series(11, cpu, 0.12).map((value) => Math.min(1, value))} max={1} format={(value) => percent.format(value)} timeLabel={label} />
            </div>
            <div className='cloudConsoleGroupedSection'>
              <LineChart title='CDN requests' summary={requests === 0 ? 'No traffic' : 'All distributions'} values={series(23, requests, 0.2)} format={(value) => `${compactCount.format(value)}/s`} timeLabel={label} />
            </div>
            <div className='cloudConsoleGroupedSection'>
              <LineChart title='AI tokens' summary={tokens === 0 ? 'No models serving' : 'All endpoints'} values={series(37, tokens, 0.25)} tone='purple' format={(value) => `${compactCount.format(value)} tokens/s`} timeLabel={label} />
            </div>
            <div className='cloudConsoleGroupedSection'>
              <LineChart title='Spend' summary={spend === 0 ? 'Nothing billed' : 'Per hour, clusters'} values={series(41, spend, 0.08)} format={(value) => `${compactMoney.format(value)}/h`} timeLabel={label} />
            </div>
          </>
        )}
      </div>
    </section>
  );
}

interface ServicesLandingProps {
  rows: Record<ServiceType, ServiceRow[]>
  clusters: Cluster[]
  distributions: Distribution[]
  ai: AiData | null
  pending: Record<ServiceType, boolean>
  errors: Record<ServiceType, Failure | undefined>
}

export function ServicesLanding({ rows, clusters, distributions, ai, pending, errors }: ServicesLandingProps) {
  const { tick } = useLive();
  const inference = rows.ai.filter((row) => row.kind === 'endpoint');
  const training = rows.ai.filter((row) => row.kind !== 'endpoint');

  return (
    <>
      <div className='cloudConsoleTypeCards'>
        <TypeCard
          title='Clusters'
          noun='cluster'
          icon={<ServerIcon />}
          description='Managed Kubernetes with autoscaling and rolling updates.'
          type='clusters'
          create='cluster'
          rows={rows.clusters}
          loading={pending.clusters}
          error={errors.clusters}
          metric={{ label: 'nodes', value: clusters.reduce((sum, cluster) => sum + cluster.nodeCount, 0) }}
        />
        <TypeCard
          title='CDN'
          noun='distribution'
          icon={<GlobeIcon />}
          description='Cache your site or API close to your users.'
          type='cdn'
          create='distribution'
          rows={rows.cdn}
          loading={pending.cdn}
          error={errors.cdn}
          metric={{ label: 'requests per second', value: distributions.reduce((sum, distribution) => sum + trafficOf(distribution, tick).requests, 0) }}
        />
        <TypeCard
          title='AI inference'
          noun='model'
          icon={<SparklesIcon />}
          description='Serve an open model on GPUs or pay per token.'
          type='ai'
          create='model'
          rows={inference}
          loading={pending.ai}
          error={errors.ai}
          metric={{ label: 'tokens per second', value: (ai?.endpoints ?? []).reduce((sum, endpoint) => sum + endpointLive(endpoint, tick).tokens, 0) }}
        />
        <TypeCard
          title='AI training'
          noun='workload'
          icon={<WandSparklesIcon />}
          description='Fine-tune models and run jobs on GPU clusters.'
          type='ai'
          create='fine-tune'
          rows={training}
          loading={pending.ai}
          error={errors.ai}
          metric={{ label: 'GPU-hours today', value: training.length === 0 ? 0 : gpuHoursToday(tick) }}
        />
      </div>
      <UsageCharts clusters={clusters} distributions={distributions} ai={ai} loading={pending.clusters || pending.cdn || pending.ai} />
    </>
  );
}
