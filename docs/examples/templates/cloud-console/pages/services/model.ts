import { LAUNCH_TICKS, endpointLive, gpuName, jobProgress, modelName, type AiData, type Endpoint, type GpuCluster, type Job } from '../../ai';
import { distributionStatus, trafficOf, type Distribution } from '../../cdn';
import { LATEST_VERSION, provisionSteps, type Cluster, type Health } from '../../data';
import type { Provision } from '../../lib/store';
import type { ServiceFilter } from '../../lib/context';
import type { ServiceKind } from '../../lib/services';
import { compactCount, plural } from '../../format';
import { healthLabels } from '../../parts/common';

export interface ServiceRow {
  id: string
  kind: ServiceKind
  filter: Exclude<ServiceFilter, 'all'>
  name: string
  detail: string
  health: Health
  status: string
  seed: number
  load: number
  outdated: boolean
}

export const clusterRow = (cluster: Cluster): ServiceRow => ({
  id: cluster.id,
  kind: 'cluster',
  filter: 'clusters',
  name: cluster.name,
  detail: `${cluster.region} · ${plural(cluster.nodeCount, 'node')}`,
  health: cluster.health,
  status: healthLabels[cluster.health],
  seed: cluster.seed,
  load: cluster.health === 'offline' ? 0 : cluster.cpuBase,
  outdated: cluster.version !== LATEST_VERSION,
});

export const provisionRow = (provision: Provision): ServiceRow => ({
  id: provision.id,
  kind: 'cluster',
  filter: 'clusters',
  name: provision.request.name,
  detail: `${provision.request.region} · ${provisionSteps[Math.min(provision.step, provisionSteps.length - 1)]}`,
  health: 'draining',
  status: 'Creating',
  seed: 1,
  load: 0,
  outdated: false,
});

const distributionHealth = { deployed: 'healthy', deploying: 'draining', disabled: 'offline', error: 'critical' } as const;

const distributionWords = { deployed: 'Serving', deploying: 'Deploying', disabled: 'Turned off', error: 'Origin errors' };

export const distributionRow = (distribution: Distribution, tick: number): ServiceRow => {
  const status = distributionStatus(distribution, tick);
  const traffic = trafficOf(distribution, tick);
  return {
    id: distribution.id,
    kind: 'distribution',
    filter: 'cdn',
    name: distribution.name,
    detail: distribution.enabled ? `${compactCount.format(traffic.requests)} requests/s` : distribution.config.origins[0]?.address ?? 'No origin',
    health: distributionHealth[status],
    status: distributionWords[status],
    seed: distribution.seed,
    load: distribution.enabled ? 0.5 : 0,
    outdated: false,
  };
};

const endpointHealth = { live: 'healthy', scaling: 'draining', cold: 'offline', failed: 'critical' } as const;

const endpointWords = { live: 'Serving', scaling: 'Scaling', cold: 'Idle', failed: 'Failed to start' };

export const endpointRow = (endpoint: Endpoint, tick: number): ServiceRow => {
  const live = endpointLive(endpoint, tick);
  const placement = endpoint.serving === 'serverless' ? 'per token' : `${endpoint.replicas} × ${gpuName(endpoint.gpu).split(' ·')[0]}`;
  return {
    id: endpoint.id,
    kind: 'endpoint',
    filter: 'ai',
    name: endpoint.name,
    detail: `${modelName(endpoint.model)} · ${placement}`,
    health: endpointHealth[endpoint.status],
    status: endpointWords[endpoint.status],
    seed: endpoint.seed,
    load: live.load,
    outdated: false,
  };
};

const jobHealth = { running: 'healthy', queued: 'draining', succeeded: 'offline', failed: 'critical', cancelled: 'offline' } as const;

const jobWords = { running: 'Training', queued: 'Waiting for GPUs', succeeded: 'Finished', failed: 'Failed', cancelled: 'Cancelled' };

export const jobRow = (job: Job, tick: number): ServiceRow => {
  const progress = jobProgress(job, tick);
  return {
    id: job.id,
    kind: 'job',
    filter: 'ai',
    name: job.name,
    detail: job.status === 'running' ? `${modelName(job.model)} · ${Math.round(progress.fraction * 100)}% done` : modelName(job.model),
    health: jobHealth[job.status],
    status: job.kind === 'batch' && job.status === 'running' ? 'Processing' : jobWords[job.status],
    seed: job.seed,
    load: job.status === 'running' ? 0.6 : 0,
    outdated: false,
  };
};

export const gpuRow = (cluster: GpuCluster, tick: number): ServiceRow => {
  const ready = tick - cluster.startTick >= LAUNCH_TICKS;
  return {
    id: cluster.id,
    kind: 'gpu',
    filter: 'ai',
    name: cluster.name,
    detail: `${cluster.nodes * 8} × ${gpuName(cluster.gpu).split(' ·')[0]} · ${cluster.region}`,
    health: ready ? 'healthy' : 'draining',
    status: ready ? 'Ready' : 'Starting',
    seed: cluster.nodes * 31,
    load: ready ? 0.7 : 0,
    outdated: false,
  };
};

export const aiRows = (data: AiData, tick: number) => [
  ...data.clusters.map((cluster) => gpuRow(cluster, tick)),
  ...data.endpoints.map((endpoint) => endpointRow(endpoint, tick)),
  ...data.jobs.map((job) => jobRow(job, tick)),
];

const attentionOrder: Health[] = ['critical', 'warning', 'draining', 'healthy', 'offline'];

export const byAttention = (left: ServiceRow, right: ServiceRow) => attentionOrder.indexOf(left.health) - attentionOrder.indexOf(right.health);
