import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { Button, Heading, Icon, Progress, ProgressTrack, Spinner, Switch, SwitchIndicator, SwitchInput, Text, TextField, TextFieldInput } from '@vega-ui/react';
import { ArrowUpCircleIcon, CheckIcon, CopyIcon, RotateCwIcon, SquareIcon, Trash2Icon } from '@vega-ui/icons';
import {
  LAUNCH_TICKS,
  endpointLive,
  gpuName,
  jobProgress,
  launchSteps,
  lossHistory,
  modelName,
  type AiData,
  type Endpoint,
  type GpuCluster,
  type Job,
} from '../../ai';
import { priceClasses, trafficOf, type Distribution } from '../../cdn';
import { LATEST_VERSION, noise, provisionSteps, type Cluster } from '../../data';
import { useConsole } from '../../lib/context';
import { clusterCpu } from '../../lib/fleet';
import { kindLabels } from '../../lib/services';
import { useLive } from '../../lib/store';
import { useClusterActions } from '../../lib/useClusterActions';
import { compactCount, count, decimal, duration, money, percent } from '../../format';
import { history } from '../../parts/charts';
import { CloseButton, Dot, InfoList } from '../../parts/common';
import { NumberInput } from '../../parts/fields';
import { LineChart } from '../../parts/LineChart';
import { DeleteDialog } from '../clusters/DeleteDialog';
import type { ServiceRow } from './model';

interface ShellProps {
  row: ServiceRow
  summary: string
  onClose?(): void
  onOpen?(): void
  openLabel?: string
  children: ReactNode
}

function InspectorShell({ row, summary, onClose, onOpen, openLabel = 'Open', children }: ShellProps) {
  const titleId = useId();

  return (
    <section className='cloudConsoleServiceInspector' aria-labelledby={titleId}>
      <div className='cloudConsoleInspectorHeader'>
        <div className='cloudConsoleStack cloudConsoleShrink'>
          <Text textStyle='caption' className='cloudConsoleMuted'>{kindLabels[row.kind]}</Text>
          <Heading id={titleId} as='h2' textStyle='title' className='cloudConsoleBreak'>{row.name}</Heading>
          <span className='cloudConsoleStatus' data-health={row.health}>
            <Dot health={row.health} />
            <Text textStyle='body-sm'>{row.status}</Text>
          </span>
        </div>
        {onClose && <CloseButton label='Close inspector' onClick={onClose} />}
      </div>
      <Text textStyle='body' className='cloudConsoleInspectorSummary'>{summary}</Text>
      {children}
      {onOpen && (
        <Button size='sm' variant='primary' appearance='ghost' className='cloudConsoleInspectorOpen' onClick={onOpen}>{openLabel}</Button>
      )}
    </section>
  );
}

function Actions({ children }: { children: ReactNode }) {
  return <div className='cloudConsoleInspectorActions'>{children}</div>;
}

interface ClusterInspectorProps {
  row: ServiceRow
  cluster: Cluster
  onClose?(): void
}

function ClusterInspector({ row, cluster, onClose }: ClusterInspectorProps) {
  const { navigate } = useConsole();
  const { tick, rollouts } = useLive();
  const actions = useClusterActions();
  const [deleting, setDeleting] = useState(false);
  const cpu = clusterCpu(cluster, tick);
  const values = cluster.health === 'offline' ? history(1, 0, 0, 0).map(() => 0) : history(cluster.seed, tick, cluster.cpuBase, 0.08);
  const upgrading = rollouts[cluster.id] !== undefined && rollouts[cluster.id].status !== 'completed';
  const outdated = cluster.version !== LATEST_VERSION;

  let summary = 'Everything looks normal.';
  if (cluster.health === 'warning') summary = 'Busier than usual. Some workloads wait for CPU.';
  if (cluster.health === 'critical') summary = 'Health checks are failing on several nodes.';
  if (cluster.health === 'offline') summary = 'Stopped. Nothing runs and nothing is billed for compute.';
  if (upgrading) summary = `Updating to ${LATEST_VERSION}, one batch of nodes at a time.`;

  return (
    <InspectorShell row={row} summary={summary} onClose={onClose} onOpen={() => navigate({ page: 'service', serviceId: cluster.id })} openLabel='Open cluster'>
      <LineChart
        title='CPU'
        summary={cpu > 0.8 ? 'Higher than usual' : cpu === 0 ? 'Idle' : 'Within the usual range'}
        values={values}
        max={1}
        tone={cpu > 0.8 ? 'amber' : 'primary'}
        format={(value) => percent.format(value)}
      />
      <InfoList
        label='Cluster facts'
        items={[
          { label: 'Region', value: `${cluster.region} · ${cluster.zones.length} zones` },
          {
            label: 'Nodes',
            value: (
              <NumberInput
                label='Nodes'
                min={1}
                max={500}
                value={cluster.nodeCount}
                onChangeValue={(value) => {
                  if (Number.isNaN(value) || value === cluster.nodeCount) return;
                  actions.scale(cluster, value);
                }}
                className='cloudConsoleNodesInput'
              />
            ),
          },
          {
            label: 'Version',
            value: outdated ? <span className='cloudConsoleUpdateHint'><span className='cloudConsoleUpdateDot' aria-hidden='true' />{cluster.version}, update available</span> : cluster.version,
          },
          { label: 'Cost this month', value: money.format(cluster.monthlyCost) },
        ]}
      />
      <Actions>
        {outdated && !upgrading && (
          <Button size='sm' variant='secondary' appearance='ghost' onClick={() => actions.upgrade([cluster])}>
            <Icon size='sm'><ArrowUpCircleIcon /></Icon>
            Update to {LATEST_VERSION}
          </Button>
        )}
        <Button size='sm' variant='secondary' appearance='ghost' disabled={cluster.health === 'offline'} onClick={() => actions.restart([cluster])}>
          <Icon size='sm'><RotateCwIcon /></Icon>
          Restart
        </Button>
        <Button size='sm' variant='secondary' appearance='transparent' className='cloudConsoleDangerText' onClick={() => setDeleting(true)}>
          <Icon size='sm'><Trash2Icon /></Icon>
          Delete…
        </Button>
      </Actions>
      <DeleteDialog clusters={[cluster]} confirmName open={deleting} onChangeOpen={setDeleting} onDelete={async (clusters) => { await actions.remove(clusters); navigate({ page: 'services' }); }} />
    </InspectorShell>
  );
}

interface DistributionInspectorProps {
  row: ServiceRow
  distribution: Distribution
  onUpdate(distribution: Distribution): void
  onClose?(): void
}

function DistributionInspector({ row, distribution, onUpdate, onClose }: DistributionInspectorProps) {
  const { cdn, navigate, notify } = useConsole();
  const { tick } = useLive();
  const id = useId();
  const [url, setUrl] = useState('');
  const traffic = trafficOf(distribution, tick);
  const scale = 0.4 + noise(distribution.seed) * 2.4;
  const values = distribution.enabled ? history(distribution.seed, tick, 0.5, 0.18).map((value) => value * 24_000 * scale) : history(1, 0, 0, 0).map(() => 0);
  const priceClass = priceClasses.find((item) => item.id === distribution.config.priceClass) ?? priceClasses[0];

  let summary = `Most requests are answered from the edge (${percent.format(traffic.hitRatio)} from cache).`;
  if (!distribution.enabled) summary = 'Turned off. Requests go straight to the origin.';
  if (distribution.enabled && distribution.broken) summary = 'The origin is returning errors, so fewer requests are cached.';

  const setEnabled = async (enabled: boolean, undo = true) => {
    try {
      onUpdate(await cdn.setEnabled(distribution.id, enabled, tick));
      notify({
        tone: 'success',
        title: enabled ? `${distribution.name} is on` : `${distribution.name} is off`,
        description: enabled ? 'Edge locations start serving within a minute.' : 'Traffic goes straight to the origin.',
        action: undo ? { label: 'Undo', onAction: () => setEnabled(!enabled, false) } : undefined,
      });
    } catch (error) {
      notify({ tone: 'error', title: 'Nothing changed', description: error instanceof Error ? error.message : undefined });
    }
  };

  const purge = async (event: FormEvent) => {
    event.preventDefault();
    const target = url.trim();
    if (target === '') return;
    try {
      onUpdate(await cdn.purge(distribution.id, 'urls', [target], tick));
      setUrl('');
      notify({
        tone: 'success',
        title: 'Purged from every edge location',
        description: target,
        action: { label: 'Undo', onAction: async () => { onUpdate(await cdn.purge(distribution.id, 'prefetch', [target], tick)); notify({ tone: 'info', title: 'Cache warmed again', description: target }); } },
      });
    } catch (error) {
      notify({ tone: 'error', title: 'Not purged', description: error instanceof Error ? error.message : undefined });
    }
  };

  return (
    <InspectorShell row={row} summary={summary} onClose={onClose} onOpen={() => navigate({ page: 'service', serviceId: distribution.id })} openLabel='Open distribution'>
      <LineChart
        title='Requests'
        summary={distribution.enabled ? `${compactCount.format(traffic.requests)} per second` : 'No traffic'}
        values={values}
        format={(value) => `${compactCount.format(value)}/s`}
      />
      <InfoList
        label='Distribution facts'
        items={[
          { label: 'Domains', value: distribution.config.domains.map((domain) => domain.name).join(', ') || 'None' },
          { label: 'Origin', value: distribution.config.origins[0]?.address ?? 'None' },
          { label: 'Served from', value: `${priceClass.pops} locations` },
          {
            label: 'Serving',
            value: (
              <Switch size='sm'>
                <SwitchInput aria-label='Serving traffic' checked={distribution.enabled} onChange={(event) => setEnabled(event.currentTarget.checked)} />
                <SwitchIndicator />
              </Switch>
            ),
          },
        ]}
      />
      <form noValidate onSubmit={purge} className='cloudConsoleInspectorForm'>
        <label htmlFor={`${id}-url`} className='cloudConsoleVisuallyHidden'>URL to purge</label>
        <TextField size='sm'>
          <TextFieldInput id={`${id}-url`} type='url' placeholder={`https://${distribution.name}/path`} value={url} spellCheck={false} onChange={(event) => setUrl(event.target.value)} />
        </TextField>
        <Button type='submit' size='sm' variant='secondary' appearance='ghost' disabled={url.trim() === ''}>Purge URL</Button>
      </form>
    </InspectorShell>
  );
}

interface AiInspectorProps<Item> {
  row: ServiceRow
  item: Item
  onUpdate(data: AiData): void
  onClose?(): void
}

function EndpointInspector({ row, item: endpoint, onUpdate, onClose }: AiInspectorProps<Endpoint>) {
  const { ai, navigate, notify } = useConsole();
  const { tick } = useLive();
  const live = endpointLive(endpoint, tick);
  const active = live.load > 0;
  const values = active ? history(endpoint.seed, tick, 0.55, 0.2).map((value) => Math.round(value * endpoint.replicas * 1_900)) : history(1, 0, 0, 0).map(() => 0);
  const [current, next] = endpoint.versions;

  let summary = live.p95 > 1_400 ? 'Responses are slower than usual.' : 'Responses arrive at the usual speed.';
  if (endpoint.status === 'cold') summary = 'Scaled to zero. The first request wakes it up in about 40 seconds.';
  if (endpoint.status === 'failed') summary = 'The model did not start. The last attempt ran out of GPU memory.';

  const setScaleToZero = async (scaleToZero: boolean, undo = true) => {
    try {
      onUpdate(await ai.updateEndpoint({ ...endpoint, scaleToZero, minReplicas: scaleToZero ? 0 : Math.max(1, endpoint.minReplicas) }));
      notify({
        tone: 'success',
        title: scaleToZero ? 'Scales to zero when idle' : 'Always keeps a replica warm',
        description: endpoint.name,
        action: undo ? { label: 'Undo', onAction: () => setScaleToZero(!scaleToZero, false) } : undefined,
      });
    } catch (error) {
      notify({ tone: 'error', title: 'Nothing changed', description: error instanceof Error ? error.message : undefined });
    }
  };

  return (
    <InspectorShell row={row} summary={summary} onClose={onClose} onOpen={() => navigate({ page: 'service', serviceId: endpoint.id })} openLabel='Open endpoint'>
      <LineChart
        title='Tokens per second'
        summary={active ? `${compactCount.format(live.tokens)} right now` : 'Idle'}
        values={values}
        tone='purple'
        format={(value) => `${compactCount.format(value)} tokens/s`}
      />
      <InfoList
        label='Endpoint facts'
        items={[
          { label: 'Model', value: modelName(endpoint.model) },
          { label: 'Runs on', value: endpoint.serving === 'serverless' ? 'Serverless, billed per token' : `${endpoint.replicas} × ${gpuName(endpoint.gpu)}` },
          { label: 'Traffic', value: next === undefined ? `${current.id} gets everything` : `${current.id} ${current.weight}% · ${next.id} ${next.weight}%` },
          { label: 'Cost per hour', value: money.format(live.cost) },
          {
            label: 'Scale to zero',
            value: (
              <Switch size='sm'>
                <SwitchInput aria-label='Scale to zero when idle' checked={endpoint.scaleToZero} onChange={(event) => setScaleToZero(event.currentTarget.checked)} />
                <SwitchIndicator />
              </Switch>
            ),
          },
        ]}
      />
    </InspectorShell>
  );
}

function JobInspector({ row, item: job, onUpdate, onClose }: AiInspectorProps<Job>) {
  const { ai, navigate, notify } = useConsole();
  const { tick } = useLive();
  const progress = jobProgress(job, tick);
  const losses = lossHistory(job, tick);
  const trains = job.kind !== 'batch';

  let summary = `${Math.round(progress.fraction * 100)}% done${progress.eta > 0 ? `, about ${duration(progress.eta)} left` : ''}.`;
  if (job.status === 'queued') summary = 'Waiting for free GPUs. It starts on its own.';
  if (job.status === 'succeeded') summary = 'Finished. The result is ready to deploy.';
  if (job.status === 'failed') summary = 'Stopped with an error. The logs show where.';
  if (job.status === 'cancelled') summary = 'Cancelled. Checkpoints are kept for 7 days.';

  const setStatus = async (status: Job['status'], undo = true) => {
    try {
      onUpdate(await ai.setJob(job.id, status, tick));
      notify({
        tone: 'success',
        title: status === 'cancelled' ? `${job.name} cancelled` : `${job.name} resumed`,
        action: undo ? { label: 'Undo', onAction: () => setStatus(job.status, false) } : undefined,
      });
    } catch (error) {
      notify({ tone: 'error', title: 'Nothing changed', description: error instanceof Error ? error.message : undefined });
    }
  };

  const clone = async () => {
    try {
      onUpdate(await ai.cloneJob(job.id, tick));
      notify({ tone: 'success', title: `${job.name} cloned`, description: 'The copy waits for free GPUs.' });
    } catch (error) {
      notify({ tone: 'error', title: 'Not cloned', description: error instanceof Error ? error.message : undefined });
    }
  };

  return (
    <InspectorShell row={row} summary={summary} onClose={onClose} onOpen={() => navigate({ page: 'service', serviceId: job.id })} openLabel='Open job and logs'>
      {(job.status === 'running' || job.status === 'failed') && <Progress size='sm' value={progress.fraction * 100} aria-label={`${job.name} progress`}><ProgressTrack /></Progress>}
      {trains && job.status !== 'queued' && (
        <LineChart
          title='Training loss'
          summary={losses[losses.length - 1] < losses[0] ? 'Going down as expected' : 'Not improving'}
          values={losses}
          max={3}
          tone='purple'
          format={(value) => `loss ${decimal.format(value)}`}
        />
      )}
      <InfoList
        label='Job facts'
        items={[
          { label: 'Model', value: modelName(job.model) },
          { label: 'GPUs', value: `${job.gpus} × ${gpuName(job.gpu).split(' ·')[0]}` },
          { label: job.kind === 'batch' ? 'Items' : 'Steps', value: `${count.format(progress.step)} of ${count.format(job.totalSteps)}` },
          { label: 'GPU-hours', value: count.format(Math.round(progress.hours)) },
        ]}
      />
      <Actions>
        <Button size='sm' variant='secondary' appearance='ghost' onClick={clone}>
          <Icon size='sm'><CopyIcon /></Icon>
          Clone
        </Button>
        {(job.status === 'running' || job.status === 'queued') && (
          <Button size='sm' variant='secondary' appearance='transparent' className='cloudConsoleDangerText' onClick={() => setStatus('cancelled')}>
            <Icon size='sm'><SquareIcon /></Icon>
            Cancel job
          </Button>
        )}
      </Actions>
    </InspectorShell>
  );
}

function GpuInspector({ row, item: cluster, onClose }: AiInspectorProps<GpuCluster>) {
  const { tick } = useLive();
  const progress = Math.min(1, (tick - cluster.startTick) / LAUNCH_TICKS);
  const step = Math.min(launchSteps.length - 1, Math.floor(progress * launchSteps.length));
  const done = progress >= 1;

  return (
    <InspectorShell row={row} summary={done ? 'Ready. Nodes passed every GPU health check.' : `${launchSteps[step]}…`} onClose={onClose}>
      <Progress size='sm' value={progress * 100} aria-label='Launch progress'><ProgressTrack /></Progress>
      <ol className='cloudConsoleLaunchSteps'>
        {launchSteps.map((label, index) => {
          const state = done || index < step ? 'done' : index === step ? 'current' : 'next';
          return (
            <li key={label} data-state={state}>
              {state === 'done' && <span className='cloudConsoleMarker' data-health='healthy' aria-hidden='true'><Icon size='2xs'><CheckIcon /></Icon></span>}
              {state === 'current' && <Spinner size={2} aria-hidden='true' className='cloudConsoleBatchSpinner' />}
              {state === 'next' && <span className='cloudConsoleMarker' aria-hidden='true' />}
              <Text textStyle='body-sm'>{label}</Text>
            </li>
          );
        })}
      </ol>
      <InfoList
        label='GPU cluster facts'
        items={[
          { label: 'GPUs', value: `${cluster.nodes * 8} × ${gpuName(cluster.gpu)}` },
          { label: 'Region', value: cluster.region },
          { label: 'Scheduler', value: cluster.orchestration === 'kubernetes' ? 'Kubernetes' : cluster.orchestration === 'slurm' ? 'Slurm' : 'Ray' },
        ]}
      />
    </InspectorShell>
  );
}

export function ProvisionSteps({ step }: { step: number }) {
  return (
    <>
      <Progress size='sm' value={(step / provisionSteps.length) * 100} aria-label='Creation progress'><ProgressTrack /></Progress>
      <ol className='cloudConsoleLaunchSteps'>
        {provisionSteps.map((label, index) => {
          const state = index < step ? 'done' : index === step ? 'current' : 'next';
          return (
            <li key={label} data-state={state}>
              {state === 'done' && <span className='cloudConsoleMarker' data-health='healthy' aria-hidden='true'><Icon size='2xs'><CheckIcon /></Icon></span>}
              {state === 'current' && <Spinner size={2} aria-hidden='true' className='cloudConsoleBatchSpinner' />}
              {state === 'next' && <span className='cloudConsoleMarker' aria-hidden='true' />}
              <Text textStyle='body-sm'>{label}</Text>
            </li>
          );
        })}
      </ol>
    </>
  );
}

function ProvisionInspector({ row, onClose }: { row: ServiceRow, onClose?(): void }) {
  const { provisions, connection } = useLive();
  const provision = provisions.find((item) => item.id === row.id);
  const step = provision?.step ?? provisionSteps.length;

  return (
    <InspectorShell row={row} summary={connection === 'live' ? 'This usually takes a few minutes. You can keep working.' : 'Waiting for the connection. Creation continues on our side.'} onClose={onClose}>
      <ProvisionSteps step={step} />
    </InspectorShell>
  );
}

export interface InspectorSources {
  clusters: Cluster[]
  distributions: Distribution[]
  ai: AiData | null
  onUpdateDistribution(distribution: Distribution): void
  onUpdateAi(data: AiData): void
}

export function Inspector({ row, sources, onClose }: { row: ServiceRow, sources: InspectorSources, onClose?(): void }) {
  if (row.kind === 'cluster') {
    const cluster = sources.clusters.find((item) => item.id === row.id);
    return cluster ? <ClusterInspector row={row} cluster={cluster} onClose={onClose} /> : <ProvisionInspector row={row} onClose={onClose} />;
  }
  if (row.kind === 'distribution') {
    const distribution = sources.distributions.find((item) => item.id === row.id);
    return distribution ? <DistributionInspector row={row} distribution={distribution} onUpdate={sources.onUpdateDistribution} onClose={onClose} /> : null;
  }
  const data = sources.ai;
  if (data === null) return null;
  if (row.kind === 'endpoint') {
    const endpoint = data.endpoints.find((item) => item.id === row.id);
    return endpoint ? <EndpointInspector row={row} item={endpoint} onUpdate={sources.onUpdateAi} onClose={onClose} /> : null;
  }
  if (row.kind === 'job') {
    const job = data.jobs.find((item) => item.id === row.id);
    return job ? <JobInspector row={row} item={job} onUpdate={sources.onUpdateAi} onClose={onClose} /> : null;
  }
  const cluster = data.clusters.find((item) => item.id === row.id);
  return cluster ? <GpuInspector row={row} item={cluster} onUpdate={sources.onUpdateAi} onClose={onClose} /> : null;
}
