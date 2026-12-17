import { createSettle, noise, wave, type Scenario } from './data';

export type Orchestration = 'kubernetes' | 'slurm' | 'ray';
export type EndpointStatus = 'live' | 'scaling' | 'cold' | 'failed';
export type JobKind = 'fine-tune' | 'training' | 'batch';
export type JobStatus = 'running' | 'queued' | 'succeeded' | 'failed' | 'cancelled';
export type License = 'Open' | 'Research only' | 'Commercial';
export type Serving = 'dedicated' | 'serverless';
export type TuneMethod = 'lora' | 'full';

export interface GpuType {
  id: string
  name: string
  memory: number
  price: number
  reservedDiscount: number
  fabric: string
  capacity: { region: string, total: number, used: number }[]
}

export interface ModelCard {
  id: string
  name: string
  params: string
  context: number
  input: number
  output: number
  license: License
  task: string
}

export interface EndpointVersion {
  id: string
  weight: number
}

export interface Endpoint {
  id: string
  name: string
  model: string
  status: EndpointStatus
  gpu: string
  replicas: number
  minReplicas: number
  maxReplicas: number
  scaleToZero: boolean
  concurrency: number
  rateLimit: number
  versions: EndpointVersion[]
  serving: Serving
  seed: number
}

export interface Job {
  id: string
  name: string
  kind: JobKind
  status: JobStatus
  model: string
  gpus: number
  gpu: string
  totalSteps: number
  epochs: number
  startTick: number
  rate: number
  baseHours: number
  seed: number
}

export interface GpuCluster {
  id: string
  name: string
  gpu: string
  nodes: number
  orchestration: Orchestration
  region: string
  startTick: number
}

export interface AiData {
  gpus: GpuType[]
  endpoints: Endpoint[]
  jobs: Job[]
  clusters: GpuCluster[]
  tokensUsed: number
  tokenQuota: number
  spend: { id: string, label: string, amount: number }[]
}

export interface LaunchRequest {
  name: string
  gpu: string
  nodes: number
  orchestration: Orchestration
  image: string
  storage: number
  region: string
  partition: string
  queue: string
  headSize: string
  workerSize: string
}

export interface FineTuneRequest {
  name: string
  model: string
  dataset: string
  method: TuneMethod
  epochs: number
  learningRate: string
  rank: number
  evalSplit: number
}

export const GPUS_PER_NODE = 8;
export const LAUNCH_TICKS = 18;

export const launchSteps = ['Reserving GPUs', 'Booting nodes', 'Joining the fabric', 'Mounting shared storage', 'Starting the scheduler', 'Running GPU health checks'];

export const images = ['PyTorch 2.x + CUDA', 'JAX', 'Inference runtime'];

export const gpuTypes: GpuType[] = [
  { id: 'a80', name: 'A80 · 80 GB', memory: 80, price: 2.1, reservedDiscount: 0.38, fabric: '400 Gb/s fabric', capacity: [{ region: 'eu-1', total: 512, used: 384 }, { region: 'us-2', total: 768, used: 701 }, { region: 'ap-1', total: 256, used: 120 }] },
  { id: 'b141', name: 'B141 · 141 GB', memory: 141, price: 3.9, reservedDiscount: 0.42, fabric: '800 Gb/s fabric', capacity: [{ region: 'eu-1', total: 256, used: 232 }, { region: 'us-2', total: 512, used: 498 }, { region: 'ap-1', total: 128, used: 64 }] },
  { id: 'c192', name: 'C192 · 192 GB', memory: 192, price: 5.6, reservedDiscount: 0.45, fabric: '1.6 Tb/s fabric', capacity: [{ region: 'eu-1', total: 128, used: 126 }, { region: 'us-2', total: 256, used: 208 }, { region: 'ap-1', total: 0, used: 0 }] },
];

export const models: ModelCard[] = [
  { id: 'open-lm-8b', name: 'Open LM 8B Instruct', params: '8B', context: 128_000, input: 0.1, output: 0.2, license: 'Open', task: 'Chat' },
  { id: 'open-lm-70b', name: 'Open LM 70B Instruct', params: '70B', context: 128_000, input: 0.6, output: 0.8, license: 'Open', task: 'Chat' },
  { id: 'coder-32b', name: 'Coder 32B', params: '32B', context: 64_000, input: 0.4, output: 0.6, license: 'Commercial', task: 'Code' },
  { id: 'vision-11b', name: 'Vision 11B', params: '11B', context: 32_000, input: 0.2, output: 0.3, license: 'Research only', task: 'Vision' },
  { id: 'embed-1b', name: 'Embed 1B', params: '1B', context: 8_000, input: 0.02, output: 0, license: 'Open', task: 'Embeddings' },
];

export const modelName = (id: string) => models.find((model) => model.id === id)?.name ?? id;

export const gpuName = (id: string) => gpuTypes.find((gpu) => gpu.id === id)?.name ?? id;

const baseEndpoints: Omit<Endpoint, 'seed'>[] = [
  { id: 'ep-chat', name: 'support-chat', model: 'open-lm-70b', status: 'live', gpu: 'b141', replicas: 6, minReplicas: 2, maxReplicas: 12, scaleToZero: false, concurrency: 16, rateLimit: 6_000, versions: [{ id: 'v3', weight: 80 }, { id: 'v4', weight: 20 }], serving: 'dedicated' },
  { id: 'ep-code', name: 'code-review', model: 'coder-32b', status: 'scaling', gpu: 'a80', replicas: 3, minReplicas: 1, maxReplicas: 8, scaleToZero: false, concurrency: 8, rateLimit: 1_200, versions: [{ id: 'v2', weight: 100 }], serving: 'dedicated' },
  { id: 'ep-embed', name: 'search-embed', model: 'embed-1b', status: 'live', gpu: 'a80', replicas: 2, minReplicas: 1, maxReplicas: 4, scaleToZero: false, concurrency: 64, rateLimit: 30_000, versions: [{ id: 'v1', weight: 100 }], serving: 'serverless' },
  { id: 'ep-vision', name: 'receipt-reader', model: 'vision-11b', status: 'cold', gpu: 'a80', replicas: 0, minReplicas: 0, maxReplicas: 4, scaleToZero: true, concurrency: 4, rateLimit: 300, versions: [{ id: 'v1', weight: 100 }], serving: 'dedicated' },
  { id: 'ep-draft', name: 'draft-writer', model: 'open-lm-8b', status: 'failed', gpu: 'a80', replicas: 0, minReplicas: 1, maxReplicas: 4, scaleToZero: false, concurrency: 16, rateLimit: 2_000, versions: [{ id: 'v5', weight: 100 }], serving: 'dedicated' },
];

const baseJobs: Omit<Job, 'seed' | 'startTick'>[] = [
  { id: 'job-tune-support', name: 'support-tone-lora', kind: 'fine-tune', status: 'running', model: 'open-lm-8b', gpus: 8, gpu: 'a80', totalSteps: 3_000, epochs: 3, rate: 9, baseHours: 41 },
  { id: 'job-train-ranker', name: 'ranker-pretrain', kind: 'training', status: 'running', model: 'open-lm-70b', gpus: 256, gpu: 'b141', totalSteps: 120_000, epochs: 1, rate: 45, baseHours: 18_430 },
  { id: 'job-batch-tags', name: 'catalog-tagging', kind: 'batch', status: 'running', model: 'vision-11b', gpus: 16, gpu: 'a80', totalSteps: 2_400_000, epochs: 1, rate: 2_200, baseHours: 96 },
  { id: 'job-tune-code', name: 'code-style-full', kind: 'fine-tune', status: 'queued', model: 'coder-32b', gpus: 64, gpu: 'b141', totalSteps: 8_000, epochs: 2, rate: 0, baseHours: 0 },
  { id: 'job-batch-embed', name: 'reindex-embeddings', kind: 'batch', status: 'succeeded', model: 'embed-1b', gpus: 8, gpu: 'a80', totalSteps: 900_000, epochs: 1, rate: 0, baseHours: 22 },
  { id: 'job-tune-legal', name: 'contracts-lora', kind: 'fine-tune', status: 'failed', model: 'open-lm-70b', gpus: 32, gpu: 'b141', totalSteps: 4_000, epochs: 3, rate: 0, baseHours: 310 },
];

const longName = 'experimental-multilingual-instruction-following-evaluation-run-with-extended-context';

export const createAiData = (scenario: Scenario): AiData => {
  const spend = [
    { id: 'gpu', label: 'GPU compute', amount: 184_200 },
    { id: 'inference', label: 'Inference', amount: 61_800 },
    { id: 'fine-tune', label: 'Fine-tuning', amount: 22_400 },
    { id: 'storage', label: 'Storage', amount: 9_300 },
  ];

  if (scenario === 'empty') {
    return { gpus: gpuTypes, endpoints: [], jobs: [], clusters: [], tokensUsed: 0, tokenQuota: 2_000_000_000, spend: spend.map((item) => ({ ...item, amount: 0 })) };
  }

  if (scenario === 'stress') {
    const endpoints = Array.from({ length: 48 }, (_, index) => {
      const base = baseEndpoints[index % baseEndpoints.length];
      return { ...base, id: `ep-${index}`, name: index === 2 ? longName : `${base.name}-${index}`, seed: 700 + index * 11, replicas: base.replicas + (index % 5) * 4 };
    });
    const jobs = Array.from({ length: 64 }, (_, index) => {
      const base = baseJobs[index % baseJobs.length];
      return { ...base, id: `job-${index}`, name: index === 1 ? longName : `${base.name}-${index}`, seed: 800 + index * 13, startTick: -((index * 37) % 400), totalSteps: base.totalSteps * (1 + (index % 3)) };
    });
    return { gpus: gpuTypes, endpoints, jobs, clusters: [], tokensUsed: 9_999_999_999, tokenQuota: 12_000_000_000, spend: spend.map((item) => ({ ...item, amount: item.amount * 40 })) };
  }

  return {
    gpus: gpuTypes,
    endpoints: baseEndpoints.map((item, index) => ({ ...item, seed: 700 + index * 11 })),
    jobs: baseJobs.map((item, index) => ({ ...item, seed: 800 + index * 13, startTick: -(index * 90 + 120) })),
    clusters: [],
    tokensUsed: 1_284_000_000,
    tokenQuota: 2_000_000_000,
    spend,
  };
};

export const gpuHoursToday = (tick: number) => Math.round(1_840 + tick * 0.9);

export const endpointLive = (endpoint: Endpoint, tick: number) => {
  const active = endpoint.status === 'live' || endpoint.status === 'scaling';
  const load = active ? wave(endpoint.seed, tick, 0.55, 0.2) : 0;
  return {
    tokens: Math.round(load * endpoint.replicas * 1_900),
    p50: active ? Math.round(180 + wave(endpoint.seed + 1, tick, 0.4, 0.1) * 300) : 0,
    p95: active ? Math.round(620 + wave(endpoint.seed + 2, tick, 0.4, 0.15) * 900) : 0,
    requests: Math.round(load * endpoint.replicas * 140),
    cost: endpoint.replicas * (gpuTypes.find((gpu) => gpu.id === endpoint.gpu)?.price ?? 2) * (endpoint.model === 'open-lm-70b' ? 4 : 1),
    load,
  };
};

export const jobProgress = (job: Job, tick: number) => {
  if (job.status === 'succeeded') return { step: job.totalSteps, fraction: 1, eta: 0, hours: job.baseHours };
  if (job.status !== 'running') {
    const done = job.status === 'failed' ? 0.41 : 0;
    return { step: Math.round(job.totalSteps * done), fraction: done, eta: 0, hours: job.baseHours };
  }
  const elapsed = tick - job.startTick;
  const step = Math.min(job.totalSteps, Math.round(job.totalSteps * 0.2 + elapsed * job.rate));
  const fraction = step / job.totalSteps;
  const remaining = job.rate === 0 ? 0 : (job.totalSteps - step) / job.rate;
  return { step, fraction, eta: remaining * 1000, hours: job.baseHours + (elapsed * job.gpus) / 3_600 };
};

export const lossAt = (job: Job, step: number) => {
  const progress = step / Math.max(1, job.totalSteps);
  return 0.35 + 2.4 * Math.exp(-4.2 * progress) + (noise(job.seed * 31 + Math.floor(step / 7)) - 0.5) * 0.08;
};

export const lossHistory = (job: Job, tick: number) => {
  const { step } = jobProgress(job, tick);
  const span = Math.max(job.rate, job.totalSteps / 200);
  return Array.from({ length: 62 }, (_, index) => lossAt(job, Math.max(0, step - (61 - index) * span)));
};

export const launchEstimate = (request: Pick<LaunchRequest, 'gpu' | 'nodes' | 'storage'>) => {
  const gpu = gpuTypes.find((item) => item.id === request.gpu) ?? gpuTypes[0];
  const hourly = gpu.price * request.nodes * GPUS_PER_NODE + request.storage * 0.18;
  return { hourly, minutes: 6 + Math.ceil(request.nodes / 8) * 2 };
};

export const tuneEstimate = (request: Pick<FineTuneRequest, 'model' | 'method' | 'epochs' | 'rank'>) => {
  const size = Number.parseFloat(models.find((model) => model.id === request.model)?.params ?? '8') || 8;
  const factor = request.method === 'full' ? 6 : 1 + request.rank / 64;
  const gpuHours = Math.round(size * factor * request.epochs * 1.4);
  return { gpuHours, cost: gpuHours * 2.1 };
};

const answers = [
  'A cache stores recent results close to the reader, so repeated requests skip the slow path. Keep entries small and give them a clear expiry.',
  'Start with the error rate and p95 latency of the endpoint, then compare them with the deploy time of the new version.',
  'Rolling updates replace a few replicas at a time and wait for health checks, so traffic never drops to zero.',
];

export const answerFor = (prompt: string) => answers[prompt.length % answers.length];

export const createAiApi = (scenario: Scenario) => {
  const settle = createSettle(scenario);
  let data = createAiData(scenario);

  return {
    nameOf(id: string) {
      return [...data.endpoints, ...data.jobs, ...data.clusters].find((item) => item.id === id)?.name;
    },

    async load() {
      await settle('ai', 'GPU capacity could not be loaded. The scheduler did not respond.');
      return structuredClone(data);
    },

    async launch(request: LaunchRequest, tick: number) {
      await settle('send:ai-launch', `Not enough ${gpuName(request.gpu)} capacity in ${request.region} right now. Your settings are kept — try again or pick another region.`);
      const cluster: GpuCluster = { id: `gc-${Date.now().toString(36)}`, name: request.name, gpu: request.gpu, nodes: request.nodes, orchestration: request.orchestration, region: request.region, startTick: tick };
      data = { ...data, clusters: [cluster, ...data.clusters] };
      return structuredClone(data);
    },

    async deployModel(model: string, serving: Serving, gpu: string, tick: number) {
      await settle('send:ai-deploy', 'The model could not be deployed: the weights download timed out. Nothing was billed.');
      const card = models.find((item) => item.id === model);
      const endpoint: Endpoint = {
        id: `ep-${Date.now().toString(36)}`,
        name: (card?.name ?? model).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        model,
        status: 'scaling',
        gpu,
        replicas: serving === 'serverless' ? 0 : 1,
        minReplicas: serving === 'serverless' ? 0 : 1,
        maxReplicas: 4,
        scaleToZero: serving === 'serverless',
        concurrency: 8,
        rateLimit: 1_000,
        versions: [{ id: 'v1', weight: 100 }],
        serving,
        seed: 1000 + tick,
      };
      data = { ...data, endpoints: [endpoint, ...data.endpoints] };
      return structuredClone(data);
    },

    async updateEndpoint(endpoint: Endpoint) {
      await settle('send:ai-endpoint', 'The endpoint was not updated. The router rejected the change; traffic is unchanged.');
      data = { ...data, endpoints: data.endpoints.map((item) => (item.id === endpoint.id ? endpoint : item)) };
      return structuredClone(data);
    },

    async createFineTune(request: FineTuneRequest, tick: number) {
      await settle('send:ai-tune', 'The job was not queued: the dataset could not be read. Check the file and try again.');
      const job: Job = { id: `job-${Date.now().toString(36)}`, name: request.name, kind: 'fine-tune', status: 'running', model: request.model, gpus: request.method === 'full' ? 64 : 8, gpu: 'a80', totalSteps: 1_000 * request.epochs, epochs: request.epochs, startTick: tick, rate: 12, baseHours: 0, seed: 900 + tick };
      data = { ...data, jobs: [job, ...data.jobs] };
      return structuredClone(data);
    },

    async setJob(id: string, status: JobStatus, tick: number) {
      await settle('send:ai-job', 'The scheduler did not accept the change. Try again.');
      data = { ...data, jobs: data.jobs.map((job) => (job.id === id ? { ...job, status, startTick: status === 'running' ? tick : job.startTick } : job)) };
      return structuredClone(data);
    },

    async cloneJob(id: string, tick: number) {
      await settle('send:ai-clone', 'The job was not cloned. Try again.');
      const source = data.jobs.find((job) => job.id === id);
      if (source === undefined) return structuredClone(data);
      const copy: Job = { ...source, id: `job-${Date.now().toString(36)}`, name: `${source.name}-copy`, status: 'queued', startTick: tick, baseHours: 0, seed: source.seed + 1 };
      data = { ...data, jobs: [copy, ...data.jobs] };
      return structuredClone(data);
    },

    async requestQuota(amount: number) {
      await settle('send:ai-quota', 'The request was not sent. Try again.');
      return amount;
    },
  };
};

export type AiApi = ReturnType<typeof createAiApi>;
