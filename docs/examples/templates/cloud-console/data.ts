export type Scenario = 'default' | 'empty' | 'loading' | 'error' | 'stress';

export type PageId = 'overview' | 'services' | 'service' | 'new-service' | 'new-cluster' | 'activity' | 'incident' | 'billing' | 'settings';

export type ClusterTab = 'topology' | 'nodes' | 'workloads' | 'rollout' | 'logs' | 'console' | 'settings';

export type Health = 'healthy' | 'warning' | 'critical' | 'draining' | 'offline';

export type RegionId = 'eu-1' | 'us-2' | 'ap-1' | (string & {});

export type Environment = 'production' | 'staging' | 'development';

export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface Region {
  id: RegionId
  label: string
  zones: string[]
  latency: number
}

export interface Autoscaling {
  enabled: boolean
  min: number
  max: number
  targetCpu: number
}

export interface Maintenance {
  day: Weekday
  start: string
  hours: number
}

export interface Cluster {
  id: string
  name: string
  region: RegionId
  zones: string[]
  version: string
  health: Health
  environment: Environment
  nodeCount: number
  createdAt: number
  monthlyCost: number
  seed: number
  cpuBase: number
  memoryBase: number
  labels: string[]
  autoscaling: Autoscaling
  maintenance: Maintenance
}

export interface ClusterNode {
  id: string
  zone: string
  rack: string
  machine: string
  health: Health
  seed: number
  cpuBase: number
  memoryBase: number
  pods: number
  ip: string
  uptimeDays: number
  labels: string[]
}

export interface Revision {
  revision: number
  image: string
  at: number
  author: string
  status: 'active' | 'superseded' | 'rolled-back'
}

export interface Workload {
  id: string
  name: string
  kind: 'Deployment' | 'StatefulSet' | 'DaemonSet'
  replicas: number
  ready: number
  image: string
  cpu: number
  memory: number
  history: Revision[]
}

export type Severity = 'sev1' | 'sev2' | 'sev3';

export type IncidentStatus = 'open' | 'acknowledged' | 'resolved';

export interface Person {
  id: string
  name: string
  email: string
}

export interface TimelineEntry {
  id: string
  at: number
  kind: 'alert' | 'status' | 'comment' | 'event'
  authorId: string | null
  text: string
}

export interface LinkedAlert {
  id: string
  name: string
  value: string
  firing: boolean
}

export interface Incident {
  id: string
  title: string
  severity: Severity
  status: IncidentStatus
  clusterId: string
  clusterName: string
  services: string[]
  startedAt: number
  resolvedAt: number | null
  assigneeId: string | null
  responders: string[]
  alerts: LinkedAlert[]
  timeline: TimelineEntry[]
}

export type Metric = 'cpu' | 'memory' | 'latency' | 'errors' | 'disk' | 'restarts';

export type Channel = 'email' | 'pager' | 'chat' | 'webhook';

export interface AlertRule {
  id: string
  name: string
  metric: Metric
  condition: 'above' | 'below'
  threshold: number
  duration: string
  channels: Channel[]
  severity: Severity
  enabled: boolean
  scope: string
  lastFiredAt: number | null
}

export interface Silence {
  id: string
  matcher: string
  start: string
  end: string
  comment: string
  createdBy: string
}

export interface Firing {
  id: string
  ruleName: string
  clusterName: string
  value: string
  at: number
  resolved: boolean
}

export interface Alerts {
  rules: AlertRule[]
  silences: Silence[]
  firings: Firing[]
}

export type Role = 'owner' | 'admin' | 'operator' | 'viewer';

export interface Member extends Person {
  role: Role
  lastActive: number | null
  you: boolean
}

export interface ApiKey {
  id: string
  name: string
  prefix: string
  scope: 'read' | 'write'
  createdAt: number
  lastUsed: number | null
}

export interface AuditEntry {
  id: string
  at: number
  actor: string
  action: string
  target: string
  ip: string
  outcome: 'success' | 'denied'
}

export interface Access {
  members: Member[]
  keys: ApiKey[]
  audit: AuditEntry[]
}

export interface CostItem {
  id: string
  label: string
  cost: number
}

export interface MonthCost {
  month: number
  cost: number
}

export interface Billing {
  monthToDate: number
  forecast: number
  budget: number
  threshold: number
  byService: CostItem[]
  trend: MonthCost[]
}

export interface Resources {
  incidents: Incident[]
  alerts: Alerts
  access: Access
  billing: Billing
}

export type ResourceKind = keyof Resources;

export interface MachineType {
  id: string
  label: string
  family: string
  cpu: number
  memory: number
  price: number
}

export interface NodePool {
  id: string
  name: string
  machine: string
  count: number
}

export interface AddOn {
  id: string
  label: string
  description: string
  price: number
}

export interface ClusterRequest {
  name: string
  region: RegionId
  zones: string[]
  pools: NodePool[]
  cidr: string
  addOns: string[]
}

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogLine {
  index: number
  time: number
  level: LogLevel
  source: string
  message: string
}

export interface FleetEvent {
  index: number
  time: number
  tone: Health
  cluster: string
  text: string
}

export const DAY = 86_400_000;

export const LATEST_VERSION = '1.31.2';

export const versions = ['1.31.2', '1.30.4', '1.29.8'];

export const regions: Region[] = [
  { id: 'eu-1', label: 'Europe 1', zones: ['eu-1a', 'eu-1b', 'eu-1c'], latency: 18 },
  { id: 'us-2', label: 'Americas 2', zones: ['us-2a', 'us-2b', 'us-2c'], latency: 96 },
  { id: 'ap-1', label: 'Asia Pacific 1', zones: ['ap-1a', 'ap-1b'], latency: 184 },
];

export type Availability = 'available' | 'limited' | 'unavailable';

export interface Location {
  id: RegionId
  area: string
  longitude: number
  latitude: number
  latency: number
  availability: Availability
  zones: string[]
}

export const userLocation = { longitude: 4.9, latitude: 52.4 };

const zonesOf = (id: string, count: number) => Array.from({ length: count }, (_, index) => `${id}${'abc'[index]}`);

export const baseLocations: Omit<Location, 'zones'>[] = [
  { id: 'eu-1', area: 'Frankfurt area', longitude: 8.7, latitude: 50.1, latency: 18, availability: 'available' },
  { id: 'eu-2', area: 'Stockholm area', longitude: 18.1, latitude: 59.3, latency: 31, availability: 'limited' },
  { id: 'us-2', area: 'Ohio area', longitude: -83, latitude: 40, latency: 96, availability: 'available' },
  { id: 'us-1', area: 'Oregon area', longitude: -122.7, latitude: 45.5, latency: 142, availability: 'limited' },
  { id: 'sa-1', area: 'São Paulo area', longitude: -46.6, latitude: -23.5, latency: 190, availability: 'unavailable' },
  { id: 'me-1', area: 'Gulf area', longitude: 50.6, latitude: 26.2, latency: 98, availability: 'unavailable' },
  { id: 'af-1', area: 'Johannesburg area', longitude: 28, latitude: -26.2, latency: 170, availability: 'unavailable' },
  { id: 'ap-1', area: 'Singapore area', longitude: 103.8, latitude: 1.35, latency: 184, availability: 'available' },
  { id: 'ap-2', area: 'Tokyo area', longitude: 139.7, latitude: 35.7, latency: 232, availability: 'available' },
  { id: 'ap-3', area: 'Sydney area', longitude: 151.2, latitude: -33.9, latency: 280, availability: 'limited' },
];

const stressAreas = [
  { prefix: 'eu', area: 'Paris area', longitude: 2.35, latitude: 48.9 },
  { prefix: 'eu', area: 'Amsterdam area', longitude: 4.9, latitude: 52.4 },
  { prefix: 'eu', area: 'Brussels area', longitude: 4.35, latitude: 50.8 },
  { prefix: 'eu', area: 'Zurich area', longitude: 8.5, latitude: 47.4 },
  { prefix: 'eu', area: 'Milan area', longitude: 9.2, latitude: 45.5 },
  { prefix: 'eu', area: 'Warsaw area', longitude: 21, latitude: 52.2 },
  { prefix: 'eu', area: 'Madrid area', longitude: -3.7, latitude: 40.4 },
  { prefix: 'eu', area: 'Dublin area', longitude: -6.3, latitude: 53.3 },
  { prefix: 'eu', area: 'London area', longitude: -0.1, latitude: 51.5 },
  { prefix: 'us', area: 'Virginia area', longitude: -77.5, latitude: 39 },
  { prefix: 'us', area: 'New York area', longitude: -74, latitude: 40.7 },
  { prefix: 'us', area: 'Montreal area', longitude: -73.6, latitude: 45.5 },
  { prefix: 'us', area: 'Texas area', longitude: -97.7, latitude: 30.3 },
  { prefix: 'us', area: 'California area', longitude: -121.9, latitude: 37.3 },
  { prefix: 'ap', area: 'Mumbai area', longitude: 72.9, latitude: 19.1 },
  { prefix: 'ap', area: 'Seoul area', longitude: 127, latitude: 37.6 },
  { prefix: 'ap', area: 'Osaka area', longitude: 135.5, latitude: 34.7 },
  { prefix: 'ap', area: 'Jakarta area', longitude: 106.8, latitude: -6.2 },
  { prefix: 'ap', area: 'Hong Kong area', longitude: 114.2, latitude: 22.3 },
  { prefix: 'ap', area: 'Melbourne area', longitude: 145, latitude: -37.8 },
  { prefix: 'ap', area: 'Auckland area', longitude: 174.8, latitude: -36.8 },
  { prefix: 'me', area: 'Tel Aviv area', longitude: 34.8, latitude: 32.1 },
  { prefix: 'sa', area: 'Santiago area', longitude: -70.7, latitude: -33.4 },
  { prefix: 'sa', area: 'Bogotá area', longitude: -74.1, latitude: 4.7 },
  { prefix: 'af', area: 'Lagos area', longitude: 3.4, latitude: 6.5 },
  { prefix: 'af', area: 'Nairobi area', longitude: 36.8, latitude: -1.3 },
];

const distanceFromUser = (longitude: number, latitude: number) => {
  const radians = Math.PI / 180;
  const deltaLatitude = (latitude - userLocation.latitude) * radians;
  const deltaLongitude = (longitude - userLocation.longitude) * radians;
  const chord = Math.sin(deltaLatitude / 2) ** 2 + Math.cos(latitude * radians) * Math.cos(userLocation.latitude * radians) * Math.sin(deltaLongitude / 2) ** 2;
  return 12_742 * Math.asin(Math.sqrt(chord));
};

export const createLocations = (scenario: Scenario): Location[] => {
  const base = baseLocations.map((item) => ({ ...item, zones: zonesOf(item.id, item.id === 'eu-2' || item.id === 'ap-1' || item.id === 'ap-3' ? 2 : 3) }));
  if (scenario !== 'stress') return base;

  const counters: Record<string, number> = { eu: 2, us: 2, ap: 3, me: 1, sa: 1, af: 1 };
  const extra = stressAreas.map((item, index): Location => {
    counters[item.prefix] += 1;
    const id = `${item.prefix}-${counters[item.prefix]}`;
    const availability: Availability = index % 5 === 3 ? 'unavailable' : index % 4 === 1 ? 'limited' : 'available';
    return {
      id,
      area: index === 4 ? 'Regione metropolitana di Milano e della Lombardia occidentale' : item.area,
      longitude: item.longitude,
      latitude: item.latitude,
      latency: Math.round(8 + distanceFromUser(item.longitude, item.latitude) / 55),
      availability,
      zones: zonesOf(id, 2 + (index % 2)),
    };
  });
  return [...base, ...extra];
};

export const machineTypes: MachineType[] = [
  { id: 'std-2', label: 'Standard 2', family: 'General purpose', cpu: 2, memory: 8, price: 58 },
  { id: 'std-4', label: 'Standard 4', family: 'General purpose', cpu: 4, memory: 16, price: 116 },
  { id: 'std-8', label: 'Standard 8', family: 'General purpose', cpu: 8, memory: 32, price: 232 },
  { id: 'mem-8', label: 'Memory 8', family: 'Memory optimized', cpu: 8, memory: 64, price: 318 },
  { id: 'cpu-16', label: 'Compute 16', family: 'Compute optimized', cpu: 16, memory: 32, price: 402 },
  { id: 'acc-8', label: 'Accelerated 8', family: 'Accelerated', cpu: 8, memory: 96, price: 1_240 },
];

export const addOns: AddOn[] = [
  { id: 'metrics', label: 'Metrics and alerts', description: 'Node and workload metrics, 15 day retention.', price: 0 },
  { id: 'logs', label: 'Log retention', description: 'Keep logs for 30 days and search them.', price: 42 },
  { id: 'backups', label: 'Volume backups', description: 'Nightly snapshots of persistent volumes.', price: 36 },
  { id: 'gateway', label: 'Ingress gateway', description: 'Managed load balancer with TLS.', price: 24 },
  { id: 'mesh', label: 'Service mesh', description: 'Mutual TLS and traffic policies between services.', price: 64 },
  { id: 'scanning', label: 'Image scanning', description: 'Block images with known vulnerabilities.', price: 18 },
];

export const provisionSteps = [
  'Reserving capacity',
  'Creating the network',
  'Starting the control plane',
  'Joining node pools',
  'Installing add-ons',
  'Running health checks',
];

export const weekdays: { id: Weekday, label: string }[] = [
  { id: 'mon', label: 'Monday' },
  { id: 'tue', label: 'Tuesday' },
  { id: 'wed', label: 'Wednesday' },
  { id: 'thu', label: 'Thursday' },
  { id: 'fri', label: 'Friday' },
  { id: 'sat', label: 'Saturday' },
  { id: 'sun', label: 'Sunday' },
];

export const noise = (seed: number) => {
  let value = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b);
  value ^= value >>> 13;
  value = Math.imul(value, 0xc2b2ae35);
  value ^= value >>> 16;
  return (value >>> 0) / 4_294_967_296;
};

export const pick = <Item>(list: Item[], seed: number) => list[Math.floor(noise(seed) * list.length)];

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const wave = (seed: number, tick: number, base: number, spread: number) => {
  const position = tick / 5;
  const step = Math.floor(position);
  const fraction = position - step;
  const eased = fraction * fraction * (3 - 2 * fraction);
  const from = noise(seed * 7919 + step);
  const to = noise(seed * 7919 + step + 1);
  const smooth = from + (to - from) * eased - 0.5;
  const jitter = noise(seed * 104_729 + tick) - 0.5;
  return clamp(base + smooth * 2 * spread + jitter * spread * 0.35, 0.01, 0.99);
};

export const startOfToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today.getTime();
};

export const toIsoDate = (time: number) => {
  const date = new Date(time);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

export const isValidCidr = (value: string) => {
  const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/.exec(value.trim());
  if (match === null) return false;

  const octets = match.slice(1, 5).map(Number);
  const prefix = Number(match[5]);
  if (octets.some((octet) => octet > 255)) return false;
  return prefix >= 12 && prefix <= 24;
};

export const people: Person[] = [
  { id: 'p-alex', name: 'Alex Morgan', email: 'alex.morgan@ops.example' },
  { id: 'p-priya', name: 'Priya Raman', email: 'priya.raman@ops.example' },
  { id: 'p-jonas', name: 'Jonas Weber', email: 'jonas.weber@ops.example' },
  { id: 'p-mei', name: 'Mei Tanaka', email: 'mei.tanaka@ops.example' },
  { id: 'p-omar', name: 'Omar Haddad', email: 'omar.haddad@ops.example' },
  { id: 'p-sofia', name: 'Sofia Rossi', email: 'sofia.rossi@ops.example' },
  { id: 'p-lena', name: 'Lena Novak', email: 'lena.novak@ops.example' },
  { id: 'p-kenji', name: 'Kenji Sato', email: 'kenji.sato@ops.example' },
];

const stressPeople: Person[] = [
  { id: 'p-long', name: 'Maximilian Alexander Konstantin von Hohenberg-Lichtenstein', email: 'maximilian.alexander.konstantin.von.hohenberg-lichtenstein@operations-platform-team.example' },
  { id: 'p-q', name: 'Q', email: 'q@ops.example' },
  { id: 'p-layla', name: 'ليلى حداد', email: 'layla@ops.example' },
  { id: 'p-wang', name: '王小明', email: 'wang.xiaoming@ops.example' },
  { id: 'p-olga', name: 'Ольга Кузнецова', email: 'olga.kuznetsova@ops.example' },
];

export const getPeople = (scenario: Scenario) => {
  if (scenario === 'stress') return [...people, ...stressPeople];
  return people;
};

export const personName = (id: string | null) => {
  if (id === null) return 'System';
  const person = [...people, ...stressPeople].find((item) => item.id === id);
  return person === undefined ? 'Former member' : person.name;
};

const regionZones = (region: RegionId) => regions.find((item) => item.id === region)?.zones ?? [];

interface ClusterSeed {
  name: string
  region: RegionId
  nodes: number
  version: string
  health: Health
  environment: Environment
  labels: string[]
}

const clusterSeeds: ClusterSeed[] = [
  { name: 'prod-api', region: 'eu-1', nodes: 48, version: '1.30.4', health: 'warning', environment: 'production', labels: ['team:platform', 'tier:critical'] },
  { name: 'prod-web', region: 'eu-1', nodes: 36, version: '1.30.4', health: 'healthy', environment: 'production', labels: ['team:web'] },
  { name: 'prod-workers', region: 'us-2', nodes: 64, version: '1.30.4', health: 'healthy', environment: 'production', labels: ['team:platform'] },
  { name: 'prod-data', region: 'us-2', nodes: 24, version: '1.29.8', health: 'critical', environment: 'production', labels: ['team:data', 'tier:critical'] },
  { name: 'edge-cache', region: 'ap-1', nodes: 18, version: '1.31.2', health: 'healthy', environment: 'production', labels: ['team:edge'] },
  { name: 'batch-jobs', region: 'ap-1', nodes: 32, version: '1.30.4', health: 'healthy', environment: 'production', labels: ['team:data'] },
  { name: 'analytics', region: 'us-2', nodes: 20, version: '1.30.4', health: 'warning', environment: 'production', labels: ['team:data'] },
  { name: 'staging-api', region: 'eu-1', nodes: 8, version: '1.31.2', health: 'healthy', environment: 'staging', labels: ['team:platform'] },
  { name: 'staging-web', region: 'us-2', nodes: 6, version: '1.31.2', health: 'healthy', environment: 'staging', labels: ['team:web'] },
  { name: 'ml-training', region: 'ap-1', nodes: 16, version: '1.30.4', health: 'healthy', environment: 'development', labels: ['team:research'] },
  { name: 'internal-tools', region: 'eu-1', nodes: 5, version: '1.29.8', health: 'healthy', environment: 'development', labels: [] },
  { name: 'dev-sandbox', region: 'eu-1', nodes: 3, version: '1.31.2', health: 'offline', environment: 'development', labels: ['ephemeral'] },
];

const stressNames = [
  'production-payments-reconciliation-batch-processing-eu-primary-cluster-01',
  'cluster_with_an_extremely_long_identifier_without_any_breaks_0000000000000001',
  '生产集群-東京-第二数据中心',
  'кластер-аналитики-и-отчётности',
  'عنقود-الإنتاج-الرئيسي',
  'x',
  '🚀-launch-pad',
];

const createCluster = (item: ClusterSeed, index: number): Cluster => {
  const seed = 1000 + index * 37;
  const zones = regionZones(item.region);
  const machine = machineTypes[1 + (index % 3)];

  return {
    id: `cl-${(0x7f3a9c + index * 7919).toString(16).slice(-6)}`,
    name: item.name,
    region: item.region,
    zones,
    version: item.version,
    health: item.health,
    environment: item.environment,
    nodeCount: item.nodes,
    createdAt: startOfToday() - (40 + Math.floor(noise(seed) * 400)) * DAY,
    monthlyCost: Math.round(item.nodes * machine.price * (0.92 + noise(seed + 3) * 0.16)),
    seed,
    cpuBase: 0.32 + noise(seed + 1) * 0.36 + (item.health === 'critical' ? 0.2 : 0),
    memoryBase: 0.42 + noise(seed + 2) * 0.3,
    labels: [`env:${item.environment}`, ...item.labels],
    autoscaling: { enabled: item.environment === 'production', min: Math.max(1, Math.round(item.nodes * 0.6)), max: Math.round(item.nodes * 1.5), targetCpu: 65 },
    maintenance: { day: pick(weekdays, seed + 9).id, start: '02:00', hours: 4 },
  };
};

const stressSeed = (index: number): ClusterSeed => {
  const healths: Health[] = ['healthy', 'healthy', 'healthy', 'healthy', 'warning', 'critical', 'offline'];
  const environments: Environment[] = ['production', 'staging', 'development'];
  const regionId = regions[index % regions.length].id;
  const special = stressNames[index % stressNames.length];
  const name = index % 9 === 3 ? special : `${pick(['svc', 'api', 'web', 'jobs', 'data', 'edge'], index)}-${regionId}-${String(index).padStart(3, '0')}`;

  return {
    name,
    region: regionId,
    nodes: 3 + Math.floor(noise(index + 77) * 900),
    version: pick(versions, index + 5),
    health: pick(healths, index + 11),
    environment: pick(environments, index + 13),
    labels: index % 5 === 0 ? ['team:платформа', 'owner:运维', 'tier:critical', 'cost-center:4400-infrastructure-shared'] : ['team:platform'],
  };
};

export const createFleet = (scenario: Scenario): Cluster[] => {
  if (scenario === 'empty') return [];
  if (scenario !== 'stress') return clusterSeeds.map(createCluster);

  const first = { ...clusterSeeds[0], nodes: 4_096 };
  const seeds = [first, ...Array.from({ length: 319 }, (_, index) => stressSeed(index + 1))];
  return seeds.map((item, index) => {
    const cluster = createCluster(item, index);
    if (index === 2) return { ...cluster, monthlyCost: 9_999_999 };
    return cluster;
  });
};

const rackSize = (count: number) => {
  if (count > 1_000) return 48;
  if (count > 200) return 24;
  return 8;
};

const nodeHealth = (cluster: Cluster, index: number): Health => {
  const roll = noise(cluster.seed * 13 + index);
  if (cluster.health === 'offline') return 'offline';
  if (index === 5 && cluster.nodeCount > 12) return 'draining';
  if (cluster.health === 'critical' && roll < 0.12) return 'critical';
  if (cluster.health === 'critical' && roll < 0.18) return 'offline';
  if (cluster.health === 'warning' && roll < 0.1) return 'warning';
  if (cluster.health === 'warning' && roll < 0.13) return 'critical';
  if (roll < 0.03) return 'warning';
  return 'healthy';
};

export const createNodes = (cluster: Cluster): ClusterNode[] => {
  const perRack = rackSize(cluster.nodeCount);
  const zoneCount = cluster.zones.length;

  return Array.from({ length: cluster.nodeCount }, (_, index) => {
    const zone = cluster.zones[index % zoneCount];
    const position = Math.floor(index / zoneCount);
    const seed = cluster.seed * 31 + index;
    const letter = zone.slice(-1);

    return {
      id: `node-${letter}${position + 1}`,
      zone,
      rack: `${zone}-r${Math.floor(position / perRack) + 1}`,
      machine: machineTypes[1 + (cluster.seed % 3)].id,
      health: nodeHealth(cluster, index),
      seed,
      cpuBase: clamp(cluster.cpuBase + (noise(seed + 1) - 0.5) * 0.4, 0.05, 0.92),
      memoryBase: clamp(cluster.memoryBase + (noise(seed + 2) - 0.5) * 0.3, 0.1, 0.94),
      pods: 6 + Math.floor(noise(seed + 3) * 28),
      ip: `10.${20 + (cluster.seed % 40)}.${Math.floor(index / 250)}.${(index % 250) + 4}`,
      uptimeDays: 1 + Math.floor(noise(seed + 4) * 120),
      labels: [`zone=${zone}`, `pool=${index % 4 === 3 ? 'memory' : 'general'}`],
    };
  });
};

const workloadNames = ['api-gateway', 'auth-service', 'web-frontend', 'search', 'worker-queue', 'scheduler', 'cache', 'ingest', 'metrics-agent'];

export const createWorkloads = (cluster: Cluster, scenario: Scenario): Workload[] => {
  const names = scenario === 'stress'
    ? [...workloadNames, 'payment-reconciliation-and-settlement-processing-worker-with-retries', '服务网关', ...Array.from({ length: 40 }, (_, index) => `service-${index + 1}`)]
    : workloadNames;

  return names.map((name, index) => {
    const seed = cluster.seed * 17 + index;
    const replicas = name === 'metrics-agent' ? cluster.nodeCount : 2 + Math.floor(noise(seed) * 10);
    const ready = index === 3 && cluster.health !== 'healthy' ? replicas - 1 : replicas;
    const revision = 4 + Math.floor(noise(seed + 1) * 40);

    return {
      id: `${cluster.id}-${name}`,
      name,
      kind: name === 'metrics-agent' ? 'DaemonSet' : name === 'cache' ? 'StatefulSet' : 'Deployment',
      replicas,
      ready,
      image: `registry.example/${name}:2.${revision}.0`,
      cpu: 0.2 + noise(seed + 2) * 1.6,
      memory: 256 + Math.floor(noise(seed + 3) * 2048),
      history: Array.from({ length: 4 }, (_, step) => ({
        revision: revision - step,
        image: `registry.example/${name}:2.${revision - step}.0`,
        at: Date.now() - (step * 3 + noise(seed + step) * 2) * DAY - 3_600_000,
        author: pick(people, seed + step).name,
        status: step === 0 ? 'active' : step === 2 && index % 3 === 0 ? 'rolled-back' : 'superseded',
      })),
    };
  });
};

export const podsOn = (node: ClusterNode) => Array.from({ length: Math.min(node.pods, 12) }, (_, index) => {
  const name = pick(workloadNames, node.seed + index * 3);
  const suffix = Math.floor(noise(node.seed * 5 + index) * 1_679_616).toString(36).padStart(4, '0');
  return { id: `${name}-${suffix}`, workload: name, restarts: noise(node.seed + index * 7) < 0.15 ? 1 + Math.floor(noise(node.seed + index) * 4) : 0 };
});

const incidentSeeds: { title: string, severity: Severity, status: IncidentStatus, cluster: string, services: string[], hoursAgo: number, assignee: string | null }[] = [
  { title: 'Elevated p99 latency on api-gateway', severity: 'sev2', status: 'open', cluster: 'prod-api', services: ['api-gateway', 'auth-service'], hoursAgo: 0.4, assignee: null },
  { title: 'Primary database replica lagging behind', severity: 'sev1', status: 'acknowledged', cluster: 'prod-data', services: ['ingest', 'search'], hoursAgo: 1.6, assignee: 'p-priya' },
  { title: 'Disk pressure on three nodes in us-2b', severity: 'sev3', status: 'open', cluster: 'analytics', services: ['worker-queue'], hoursAgo: 3.2, assignee: 'p-jonas' },
  { title: 'Certificate renewal failed for edge.example', severity: 'sev2', status: 'resolved', cluster: 'edge-cache', services: ['web-frontend'], hoursAgo: 26, assignee: 'p-mei' },
  { title: 'Scheduler stuck after node pool resize', severity: 'sev3', status: 'resolved', cluster: 'batch-jobs', services: ['scheduler'], hoursAgo: 50, assignee: 'p-omar' },
  { title: 'Error rate spike after web-frontend rollout', severity: 'sev2', status: 'resolved', cluster: 'prod-web', services: ['web-frontend', 'cache'], hoursAgo: 96, assignee: 'p-alex' },
  { title: 'Control plane unreachable for 4 minutes', severity: 'sev1', status: 'resolved', cluster: 'prod-workers', services: ['scheduler', 'worker-queue'], hoursAgo: 170, assignee: 'p-sofia' },
];

const createTimeline = (incident: { status: IncidentStatus, startedAt: number, assigneeId: string | null, title: string }, seed: number): TimelineEntry[] => {
  const minute = 60_000;
  const entries: TimelineEntry[] = [
    { id: `${seed}-1`, at: incident.startedAt, kind: 'alert', authorId: null, text: `Alert fired: ${incident.title.toLowerCase()}.` },
    { id: `${seed}-2`, at: incident.startedAt + 2 * minute, kind: 'event', authorId: null, text: 'On-call engineers were paged by the pager channel.' },
  ];

  if (incident.status === 'open') return entries;

  entries.push({ id: `${seed}-3`, at: incident.startedAt + 6 * minute, kind: 'status', authorId: incident.assigneeId, text: 'Acknowledged the incident.' });
  entries.push({ id: `${seed}-4`, at: incident.startedAt + 14 * minute, kind: 'comment', authorId: incident.assigneeId, text: 'Traffic shifted to the secondary zone. Looking at the last deploy and node events.' });

  if (incident.status === 'acknowledged') return entries;

  entries.push({ id: `${seed}-5`, at: incident.startedAt + 48 * minute, kind: 'status', authorId: incident.assigneeId, text: 'Resolved: rolled back the change and confirmed metrics are back to normal.' });
  return entries;
};

export const createIncidents = (scenario: Scenario, fleet: Cluster[]): Incident[] => {
  if (scenario === 'empty') return [];

  const now = Date.now();
  const base = incidentSeeds.map((item, index) => ({ ...item, index }));
  const extra = scenario === 'stress'
    ? Array.from({ length: 140 }, (_, index) => ({
      title: index % 4 === 0
        ? 'Сбой синхронизации реплик в кластере аналитики после обновления узлов и перезапуска планировщика задач'
        : `${pick(['Latency', 'Error rate', 'Saturation', 'Packet loss'], index)} alert on ${fleet[(index * 7) % fleet.length].name}`,
      severity: pick<Severity>(['sev1', 'sev2', 'sev3'], index),
      status: pick<IncidentStatus>(['open', 'acknowledged', 'resolved', 'resolved'], index + 3),
      cluster: fleet[(index * 7) % fleet.length].name,
      services: index % 6 === 0 ? workloadNames : ['api-gateway'],
      hoursAgo: 4 + index * 3.5,
      assignee: index % 3 === 0 ? null : pick(getPeople('stress'), index).id,
      index: index + 7,
    }))
    : [];

  return [...base, ...extra].map((item) => {
    const cluster = fleet.find((entry) => entry.name === item.cluster) ?? fleet[0];
    const startedAt = now - item.hoursAgo * 3_600_000;
    const incident = { status: item.status, startedAt, assigneeId: item.assignee, title: item.title };

    return {
      id: `INC-${2041 - item.index}`,
      title: item.title,
      severity: item.severity,
      status: item.status,
      clusterId: cluster.id,
      clusterName: cluster.name,
      services: item.services,
      startedAt,
      resolvedAt: item.status === 'resolved' ? startedAt + 48 * 60_000 : null,
      assigneeId: item.assignee,
      responders: item.assignee === null ? [] : [...new Set([item.assignee, pick(people, item.index + 2).id])],
      alerts: [
        { id: `${item.index}-a1`, name: item.services[0] === 'api-gateway' ? 'p99 latency above 500 ms' : 'Error rate above 2%', value: item.status === 'resolved' ? '212 ms' : '840 ms', firing: item.status !== 'resolved' },
        { id: `${item.index}-a2`, name: 'Pod restarts above 5 in 10 min', value: '7', firing: item.status === 'open' },
      ],
      timeline: createTimeline(incident, item.index),
    };
  });
};

const ruleSeeds: Omit<AlertRule, 'id' | 'lastFiredAt'>[] = [
  { name: 'High CPU on any node', metric: 'cpu', condition: 'above', threshold: 90, duration: '5m', channels: ['pager', 'chat'], severity: 'sev2', enabled: true, scope: 'All clusters' },
  { name: 'Memory pressure', metric: 'memory', condition: 'above', threshold: 85, duration: '10m', channels: ['chat'], severity: 'sev3', enabled: true, scope: 'All clusters' },
  { name: 'p99 latency above 500 ms', metric: 'latency', condition: 'above', threshold: 500, duration: '5m', channels: ['pager', 'email'], severity: 'sev2', enabled: true, scope: 'prod-api' },
  { name: 'Error rate above 2%', metric: 'errors', condition: 'above', threshold: 2, duration: '1m', channels: ['pager'], severity: 'sev1', enabled: true, scope: 'Production' },
  { name: 'Disk almost full', metric: 'disk', condition: 'above', threshold: 90, duration: '15m', channels: ['email'], severity: 'sev3', enabled: true, scope: 'All clusters' },
  { name: 'Pod restarts above 5 in 10 min', metric: 'restarts', condition: 'above', threshold: 5, duration: '10m', channels: ['chat'], severity: 'sev3', enabled: false, scope: 'All clusters' },
  { name: 'Idle staging capacity', metric: 'cpu', condition: 'below', threshold: 10, duration: '15m', channels: ['email'], severity: 'sev3', enabled: false, scope: 'Staging' },
];

export const createAlerts = (scenario: Scenario, fleet: Cluster[]): Alerts => {
  if (scenario === 'empty') return { rules: [], silences: [], firings: [] };

  const now = Date.now();
  const stress = scenario === 'stress';
  const extraRules = stress
    ? Array.from({ length: 220 }, (_, index) => ({
      ...ruleSeeds[index % ruleSeeds.length],
      name: index % 10 === 0 ? 'Предупреждение о высокой нагрузке на процессор узлов в производственных кластерах' : `${ruleSeeds[index % ruleSeeds.length].name} · ${fleet[index % fleet.length].name}`,
      scope: fleet[index % fleet.length].name,
    }))
    : [];

  const rules = [...ruleSeeds, ...extraRules].map((rule, index) => ({
    ...rule,
    id: `rule-${index}`,
    lastFiredAt: index % 3 === 2 ? null : now - (index + 1) * 2.3 * 3_600_000,
  }));

  const silences: Silence[] = [
    { id: 'silence-1', matcher: 'cluster=staging-web', start: toIsoDate(now), end: toIsoDate(now + 2 * DAY), comment: 'Load testing the new checkout flow.', createdBy: 'Mei Tanaka' },
    { id: 'silence-2', matcher: 'alert="Disk almost full", cluster=analytics', start: toIsoDate(now - DAY), end: toIsoDate(now + 5 * DAY), comment: 'Volume migration in progress.', createdBy: 'Jonas Weber' },
  ];

  if (stress) {
    silences.push({ id: 'silence-3', matcher: 'cluster=cluster_with_an_extremely_long_identifier_without_any_breaks_0000000000000001', start: toIsoDate(now), end: toIsoDate(now + 30 * DAY), comment: '长期维护窗口 — 数据中心迁移', createdBy: 'Q' });
  }

  const firings: Firing[] = Array.from({ length: stress ? 400 : 12 }, (_, index) => ({
    id: `firing-${index}`,
    ruleName: rules[index % rules.length].name,
    clusterName: fleet[(index * 3) % fleet.length].name,
    value: pick(['94%', '88%', '840 ms', '3.1%', '92%', '7 restarts'], index),
    at: now - (index * 47 + 12) * 60_000,
    resolved: index > 2,
  }));

  return { rules, silences, firings };
};

const auditActions = [
  { action: 'cluster.restart', target: 'prod-web' },
  { action: 'workload.scale', target: 'prod-api/api-gateway' },
  { action: 'node.drain', target: 'prod-api/node-b7' },
  { action: 'apikey.create', target: 'Deploy pipeline' },
  { action: 'member.role', target: 'jonas.weber@ops.example' },
  { action: 'alert.silence', target: 'staging-web' },
  { action: 'cluster.upgrade', target: 'edge-cache → 1.31.2' },
  { action: 'sign-in', target: 'Console' },
];

export const createAccess = (scenario: Scenario): Access => {
  const now = Date.now();
  const you: Member = { ...people[0], role: 'owner', lastActive: now, you: true };

  if (scenario === 'empty') {
    return {
      members: [you],
      keys: [],
      audit: [{ id: 'audit-0', at: now - 60_000, actor: people[0].name, action: 'account.create', target: 'Ops workspace', ip: '203.0.113.24', outcome: 'success' }],
    };
  }

  const stress = scenario === 'stress';
  const roles: Role[] = ['admin', 'operator', 'operator', 'viewer'];
  const pool = getPeople(scenario);
  const members: Member[] = [
    you,
    ...pool.slice(1).map((person, index) => ({ ...person, role: roles[index % roles.length], lastActive: index === 3 ? null : now - (index + 1) * 5 * 3_600_000, you: false })),
  ];

  if (stress) {
    for (let index = 0; index < 400; index += 1) {
      members.push({ id: `p-gen-${index}`, name: `Operator ${index + 1}`, email: `operator.${index + 1}@ops.example`, role: roles[index % roles.length], lastActive: now - index * 3_600_000, you: false });
    }
  }

  const keys: ApiKey[] = [
    { id: 'key-1', name: 'Deploy pipeline', prefix: 'ck_live_8f2a', scope: 'write', createdAt: now - 80 * DAY, lastUsed: now - 600_000 },
    { id: 'key-2', name: 'Metrics exporter', prefix: 'ck_live_31c9', scope: 'read', createdAt: now - 140 * DAY, lastUsed: now - 30_000 },
    { id: 'key-3', name: 'Backup job', prefix: 'ck_live_d04e', scope: 'write', createdAt: now - 12 * DAY, lastUsed: null },
  ];

  if (stress) {
    keys.push({ id: 'key-4', name: 'Ключ для интеграции с внешней системой мониторинга и оповещения дежурных инженеров', prefix: 'ck_live_ffff', scope: 'read', createdAt: now - DAY, lastUsed: now - 1000 });
  }

  const audit: AuditEntry[] = Array.from({ length: stress ? 5_000 : 120 }, (_, index) => {
    const entry = auditActions[index % auditActions.length];
    const actor = pool[(index * 3) % pool.length].name;

    return {
      id: `audit-${index}`,
      at: now - (index * 37 + 4) * 60_000,
      actor,
      action: entry.action,
      target: entry.target,
      ip: `203.0.113.${(index * 7) % 250}`,
      outcome: index % 17 === 5 ? 'denied' : 'success',
    };
  });

  return { members, keys, audit };
};

const serviceShares = [
  { id: 'compute', label: 'Compute', share: 0.58 },
  { id: 'storage', label: 'Block storage', share: 0.14 },
  { id: 'egress', label: 'Network egress', share: 0.11 },
  { id: 'balancers', label: 'Load balancers', share: 0.07 },
  { id: 'observability', label: 'Logs and metrics', share: 0.06 },
  { id: 'backups', label: 'Backups', share: 0.04 },
];

export const createBilling = (scenario: Scenario, fleet: Cluster[]): Billing => {
  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const elapsed = today.getDate() / daysInMonth;
  const monthly = fleet.reduce((sum, cluster) => sum + cluster.monthlyCost, 0);
  const monthToDate = Math.round(monthly * elapsed);
  const stress = scenario === 'stress';

  return {
    monthToDate,
    forecast: monthly,
    budget: scenario === 'empty' ? 1_000 : stress ? 50_000_000 : 180_000,
    threshold: 0.8,
    byService: serviceShares.map((item) => ({ id: item.id, label: stress && item.id === 'egress' ? 'Исходящий сетевой трафик между регионами' : item.label, cost: Math.round(monthToDate * item.share) })),
    trend: Array.from({ length: 12 }, (_, index) => {
      const month = new Date(today.getFullYear(), today.getMonth() - 11 + index, 1).getTime();
      const growth = 0.7 + index * 0.028 + noise(index + 40) * 0.05;
      return { month, cost: index === 11 ? monthToDate : Math.round(monthly * growth) };
    }),
  };
};

const logTemplates: { level: LogLevel, text: (seed: number) => string }[] = [
  { level: 'info', text: (seed) => `GET /v1/orders/${Math.floor(noise(seed) * 90_000) + 10_000} 200 ${Math.floor(noise(seed + 1) * 80) + 4}ms` },
  { level: 'info', text: (seed) => `POST /v1/sessions 201 ${Math.floor(noise(seed) * 40) + 9}ms` },
  { level: 'debug', text: (seed) => `cache hit ratio ${(0.82 + noise(seed) * 0.17).toFixed(3)} over last 1000 lookups` },
  { level: 'info', text: (seed) => `health probe ok after ${Math.floor(noise(seed) * 9) + 1}ms` },
  { level: 'warn', text: (seed) => `slow query ${Math.floor(noise(seed) * 900) + 400}ms: SELECT * FROM events WHERE tenant_id = $1 ORDER BY created_at DESC` },
  { level: 'info', text: (seed) => `worker ${Math.floor(noise(seed) * 16)} picked job batch-${Math.floor(noise(seed + 2) * 99_999)}` },
  { level: 'error', text: (seed) => `upstream connect error: connection refused to 10.24.${Math.floor(noise(seed) * 8)}.${Math.floor(noise(seed + 1) * 250)}:8443` },
  { level: 'debug', text: () => 'refreshing service discovery endpoints' },
  { level: 'warn', text: (seed) => `retrying request to auth-service (attempt ${Math.floor(noise(seed) * 3) + 2} of 5)` },
  { level: 'info', text: (seed) => `GET /v1/catalog?page=${Math.floor(noise(seed) * 40) + 1} 200 ${Math.floor(noise(seed + 1) * 30) + 3}ms` },
];

const stressMessages = [
  'payload=eyJ0ZW5hbnQiOiJhY21lLWNvcnAtaW50ZXJuYXRpb25hbC1ob2xkaW5ncy1saW1pdGVkIiwidHJhY2VfaWQiOiIwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwIn0',
  'обработка очереди сообщений завершена: 12 480 записей за 3,2 с',
  '処理キューの再試行回数が上限に達しました',
  'تمت إعادة تشغيل العامل بعد انتهاء المهلة',
];

const logSources = ['api-gateway-7d9f-x2k4', 'auth-service-5c1b-q8mn', 'web-frontend-9a3e-k2lp', 'worker-queue-2f6d-z0rt', 'scheduler-0c4a-m3vb'];

export const logRate = (scenario: Scenario) => (scenario === 'stress' ? 60 : 4);

export const logBacklog = (scenario: Scenario) => (scenario === 'stress' ? 6_000 : 400);

export const getLogLine = (seed: number, index: number, origin: number, scenario: Scenario): LogLine => {
  const lineSeed = seed * 65_537 + index;
  const template = logTemplates[Math.floor(noise(lineSeed) * logTemplates.length)];
  const stressLine = scenario === 'stress' && index % 23 === 0;

  return {
    index,
    time: origin + Math.floor((index * 1000) / logRate(scenario)),
    level: template.level,
    source: logSources[Math.floor(noise(lineSeed + 1) * logSources.length)],
    message: stressLine ? stressMessages[index % stressMessages.length] : template.text(lineSeed + 2),
  };
};

const eventTemplates: { tone: Health, text: string }[] = [
  { tone: 'healthy', text: 'scaled api-gateway from 6 to 8 replicas' },
  { tone: 'healthy', text: 'node joined the cluster and is ready' },
  { tone: 'warning', text: 'pod worker-queue restarted after OOM' },
  { tone: 'healthy', text: 'rollout of web-frontend 2.41.0 finished' },
  { tone: 'critical', text: 'alert fired: p99 latency above 500 ms' },
  { tone: 'draining', text: 'node is draining for maintenance' },
  { tone: 'healthy', text: 'certificate renewed for api.example' },
  { tone: 'warning', text: 'disk usage crossed 85% on a node' },
  { tone: 'healthy', text: 'autoscaler added 2 nodes' },
  { tone: 'offline', text: 'node stopped responding to heartbeats' },
];

export const getFleetEvent = (fleet: Cluster[], index: number, origin: number): FleetEvent => {
  const template = eventTemplates[Math.floor(noise(index * 31 + 5) * eventTemplates.length)];
  const cluster = fleet[Math.floor(noise(index * 17 + 3) * fleet.length)];

  return {
    index,
    time: origin + index * 3000,
    tone: template.tone,
    cluster: cluster.name,
    text: template.text,
  };
};

const humanBytes = (gigabytes: number) => `${gigabytes.toFixed(0)}G`;

export const runCommand = (input: string, node: ClusterNode, cluster: Cluster, tick: number): string[] => {
  const command = input.trim();
  if (command === '') return [];

  const cpu = wave(node.seed, tick, node.cpuBase, 0.12);
  const memory = wave(node.seed + 1, tick, node.memoryBase, 0.05);
  const machine = machineTypes.find((item) => item.id === node.machine) ?? machineTypes[1];

  if (command === 'help') {
    return ['Available commands: uptime, df -h, top -n 1, free -m, hostname, uname -a, date, whoami, clear', 'This session is read-only. Changes are made from the console UI.'];
  }
  if (command === 'uptime') {
    return [` ${new Date().toTimeString().slice(0, 8)} up ${node.uptimeDays} days,  2 users,  load average: ${(cpu * machine.cpu).toFixed(2)}, ${(cpu * machine.cpu * 0.92).toFixed(2)}, ${(cpu * machine.cpu * 0.87).toFixed(2)}`];
  }
  if (command === 'hostname') return [`${node.id}.${cluster.name}.internal`];
  if (command === 'whoami') return ['viewer'];
  if (command === 'date') return [new Date().toUTCString()];
  if (command === 'uname -a') return [`Linux ${node.id} 6.8.0-cloud #42 SMP x86_64 GNU/Linux`];
  if (command === 'df -h') {
    const used = 40 + noise(node.seed + 8) * 50;
    return [
      'Filesystem      Size  Used Avail Use% Mounted on',
      `/dev/root       100G  ${humanBytes(used)}   ${humanBytes(100 - used)}  ${Math.round(used)}% /`,
      'tmpfs            16G     0   16G   0% /dev/shm',
      `/dev/nvme1n1    500G  ${humanBytes(used * 3)}  ${humanBytes(500 - used * 3)}  ${Math.round((used * 3) / 5)}% /var/lib/containers`,
    ];
  }
  if (command === 'free -m') {
    const total = machine.memory * 1024;
    const used = Math.round(total * memory);
    return [
      '               total        used        free      shared  buff/cache   available',
      `Mem:        ${String(total).padStart(8)}    ${String(used).padStart(8)}    ${String(total - used).padStart(8)}         112        2048    ${String(total - used + 1800).padStart(8)}`,
      'Swap:              0           0           0',
    ];
  }
  if (command === 'top -n 1' || command === 'top') {
    const pods = podsOn(node).slice(0, 5);
    return [
      `top - ${new Date().toTimeString().slice(0, 8)} up ${node.uptimeDays} days, load average: ${(cpu * machine.cpu).toFixed(2)}`,
      `%Cpu(s): ${(cpu * 100).toFixed(1)} us,  1.2 sy,  0.0 ni, ${(100 - cpu * 100 - 1.2).toFixed(1)} id`,
      `MiB Mem: ${machine.memory * 1024} total, ${Math.round(machine.memory * 1024 * memory)} used`,
      '',
      '  PID USER      %CPU  %MEM  COMMAND',
      ...pods.map((pod, index) => `${String(1200 + index * 97).padStart(5)} app      ${(cpu * 40 / (index + 1)).toFixed(1).padStart(5)} ${(memory * 20 / (index + 1)).toFixed(1).padStart(5)}  ${pod.workload}`),
    ];
  }
  if (/^(rm|reboot|shutdown|kill|sudo|apt|mv|cp|chmod|systemctl)\b/.test(command)) {
    return [`${command.split(' ')[0]}: permission denied (read-only session)`];
  }
  return [`${command.split(' ')[0]}: command not found. Type help for the list of commands.`];
};

export const estimateCost = (pools: NodePool[], selectedAddOns: string[]) => {
  const compute = pools.reduce((sum, pool) => {
    const machine = machineTypes.find((item) => item.id === pool.machine);
    return sum + (machine === undefined ? 0 : machine.price * pool.count);
  }, 0);
  const extras = addOns.filter((item) => selectedAddOns.includes(item.id)).reduce((sum, item) => sum + item.price, 0);
  return { compute, extras, controlPlane: 73, total: compute + extras + 73 };
};

const latency = () => 300 + Math.random() * 300;

const wait = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));

const clone = <Value>(value: Value): Value => structuredClone(value);

const loadMessages: Record<string, string> = {
  fleet: 'The fleet service did not respond in time (504).',
  incidents: 'Incidents could not be loaded. The incident service returned 503.',
  alerts: 'Alert rules could not be loaded.',
  access: 'Members and keys could not be loaded.',
  billing: 'Usage data is still being aggregated. Try again in a moment.',
  nodes: 'Node list request timed out.',
  workloads: 'Workloads could not be loaded from the control plane.',
};

export class RequestError extends Error {}

export const createSettle = (scenario: Scenario) => {
  const failed = new Set<string>();

  return async (kind: string, message: string) => {
    if (scenario === 'loading') await new Promise(() => undefined);
    await wait(latency());

    if (scenario === 'error' && !failed.has(kind)) {
      failed.add(kind);
      throw new RequestError(message);
    }
  };
};

export const createApi = (scenario: Scenario) => {
  const fleet = createFleet(scenario);
  const database: Resources = {
    incidents: createIncidents(scenario, fleet),
    alerts: createAlerts(scenario, fleet),
    access: createAccess(scenario),
    billing: createBilling(scenario, fleet),
  };
  const nodes = new Map<string, ClusterNode[]>();
  const workloads = new Map<string, Workload[]>();
  const loaded = new Set<string>();
  const settle = createSettle(scenario);

  const send = (kind: string, message: string) => settle(`send:${kind}`, message);

  const updateIncident = (id: string, change: (incident: Incident) => Incident) => {
    database.incidents = database.incidents.map((incident) => (incident.id === id ? change(incident) : incident));
    return clone(database.incidents);
  };

  const entry = (kind: TimelineEntry['kind'], text: string): TimelineEntry => ({ id: `entry-${Date.now()}-${Math.random()}`, at: Date.now(), kind, authorId: people[0].id, text });

  return {
    scenario,
    you: people[0],

    async loadLocations() {
      await settle('locations', 'Region availability could not be checked. Capacity data is temporarily unavailable.');
      return createLocations(scenario);
    },

    async loadFleet() {
      await settle('fleet', loadMessages.fleet);
      return clone(fleet);
    },

    peek<Kind extends ResourceKind>(kind: Kind): Resources[Kind] | undefined {
      if (!loaded.has(kind)) return undefined;
      return clone(database[kind]);
    },

    async load<Kind extends ResourceKind>(kind: Kind): Promise<Resources[Kind]> {
      await settle(kind, loadMessages[kind]);
      loaded.add(kind);
      return clone(database[kind]);
    },

    async loadNodes(cluster: Cluster) {
      await settle('nodes', loadMessages.nodes);
      const cached = nodes.get(cluster.id);
      if (cached !== undefined) return cached;

      const created = createNodes(cluster);
      nodes.set(cluster.id, created);
      return created;
    },

    async loadWorkloads(cluster: Cluster) {
      await settle('workloads', loadMessages.workloads);
      const cached = workloads.get(cluster.id);
      if (cached !== undefined) return clone(cached);

      const created = createWorkloads(cluster, scenario);
      workloads.set(cluster.id, created);
      return clone(created);
    },

    async scaleWorkload(cluster: Cluster, id: string, replicas: number) {
      await send('scale', 'The control plane rejected the change: quota check timed out. Nothing was changed.');
      const list = (workloads.get(cluster.id) ?? []).map((item) => (item.id === id ? { ...item, replicas, ready: Math.min(item.ready, replicas) } : item));
      workloads.set(cluster.id, list);
      return clone(list);
    },

    async restartWorkload(cluster: Cluster, id: string) {
      await wait(latency());
      const list = workloads.get(cluster.id) ?? [];
      return clone(list.find((item) => item.id === id));
    },

    async clusterAction(ids: string[], action: 'restart' | 'upgrade' | 'delete') {
      await send(`cluster-${action}`, `The ${action} request could not be queued. No clusters were changed.`);
      return ids;
    },

    async startUpgrade(cluster: Cluster, version: string) {
      await send('upgrade', `The upgrade to ${version} could not start: a preflight check timed out. ${cluster.name} was not changed.`);
      return version;
    },

    async createCluster(request: ClusterRequest) {
      await send('create', 'Capacity in this region is temporarily exhausted. Your settings are kept — try again.');
      return request;
    },

    async saveSettings(cluster: Cluster) {
      await send('settings', 'Settings were not saved: the control plane is busy applying another change.');
      return cluster;
    },

    async nodeAction(action: string) {
      await wait(latency());
      return action;
    },

    acknowledge: async (id: string) => {
      await send('acknowledge', 'The acknowledgement did not reach the pager service. Try again.');
      return updateIncident(id, (incident) => ({
        ...incident,
        status: 'acknowledged',
        assigneeId: incident.assigneeId ?? people[0].id,
        responders: incident.responders.includes(people[0].id) ? incident.responders : [...incident.responders, people[0].id],
        timeline: [...incident.timeline, entry('status', 'Acknowledged the incident.')],
      }));
    },

    assign: async (id: string, personId: string) => {
      await wait(latency());
      return updateIncident(id, (incident) => ({
        ...incident,
        assigneeId: personId,
        responders: incident.responders.includes(personId) ? incident.responders : [...incident.responders, personId],
        timeline: [...incident.timeline, entry('event', `Assigned to ${personName(personId)}.`)],
      }));
    },

    setSeverity: async (id: string, severity: Severity) => {
      await wait(latency());
      return updateIncident(id, (incident) => ({
        ...incident,
        severity,
        timeline: [...incident.timeline, entry('status', `Changed severity to ${severity.toUpperCase()}.`)],
      }));
    },

    addNote: async (id: string, text: string) => {
      await wait(latency());
      return updateIncident(id, (incident) => ({ ...incident, timeline: [...incident.timeline, entry('comment', text)] }));
    },

    resolve: async (id: string, summary: string) => {
      await wait(latency());
      return updateIncident(id, (incident) => ({
        ...incident,
        status: 'resolved',
        resolvedAt: Date.now(),
        alerts: incident.alerts.map((alert) => ({ ...alert, firing: false })),
        timeline: [...incident.timeline, entry('status', `Resolved: ${summary}`)],
      }));
    },

    async saveRule(rule: AlertRule) {
      await send('rule', 'The rule was not saved: the alerting service is restarting.');
      const exists = database.alerts.rules.some((item) => item.id === rule.id);
      database.alerts.rules = exists ? database.alerts.rules.map((item) => (item.id === rule.id ? rule : item)) : [rule, ...database.alerts.rules];
      return clone(database.alerts);
    },

    async toggleRule(id: string, enabled: boolean) {
      await wait(200);
      database.alerts.rules = database.alerts.rules.map((item) => (item.id === id ? { ...item, enabled } : item));
      return clone(database.alerts);
    },

    async addSilence(silence: Silence) {
      await wait(latency());
      database.alerts.silences = [silence, ...database.alerts.silences];
      return clone(database.alerts);
    },

    async removeSilence(id: string) {
      await wait(200);
      database.alerts.silences = database.alerts.silences.filter((item) => item.id !== id);
      return clone(database.alerts);
    },

    async changeRole(id: string, role: Role) {
      await wait(250);
      database.access.members = database.access.members.map((item) => (item.id === id ? { ...item, role } : item));
      return clone(database.access);
    },

    async invite(email: string, role: Role) {
      await send('invite', 'The invitation email could not be sent. Try again.');
      const member: Member = { id: `p-new-${Date.now()}`, name: email.split('@')[0], email, role, lastActive: null, you: false };
      database.access.members = [...database.access.members, member];
      return clone(database.access);
    },

    async createKey(name: string, scope: ApiKey['scope']) {
      await send('key', 'The key was not created. The secrets service did not respond.');
      const secret = `ck_live_${Array.from({ length: 40 }, () => Math.floor(Math.random() * 36).toString(36)).join('')}`;
      database.access.keys = [{ id: `key-${Date.now()}`, name, prefix: secret.slice(0, 12), scope, createdAt: Date.now(), lastUsed: null }, ...database.access.keys];
      return { access: clone(database.access), secret };
    },

    async revokeKey(id: string) {
      await wait(250);
      database.access.keys = database.access.keys.filter((item) => item.id !== id);
      return clone(database.access);
    },

    async saveBudget(budget: number, threshold: number) {
      await send('budget', 'The budget was not saved. Try again.');
      database.billing = { ...database.billing, budget, threshold };
      return clone(database.billing);
    },
  };
};

export type Api = ReturnType<typeof createApi>;

export interface ConsoleNotification {
  id: string
  title: string
  detail: string
  at: number
  tone: Health
  route: { page: PageId, serviceId?: string, incidentId?: string }
}

export const createNotifications = (scenario: Scenario, fleet: Cluster[]): ConsoleNotification[] => {
  if (scenario === 'empty' || fleet.length === 0) return [];

  const now = Date.now();
  const list: ConsoleNotification[] = [
    { id: 'n1', title: 'INC-2041 opened', detail: 'Elevated p99 latency on api-gateway in prod-api', at: now - 24 * 60_000, tone: 'critical', route: { page: 'incident', incidentId: 'INC-2041' } },
    { id: 'n2', title: 'Version 1.31.2 is available', detail: 'Upgrade clusters to get the latest security fixes', at: now - 3 * 3_600_000, tone: 'healthy', route: { page: 'services' } },
    { id: 'n3', title: 'Node drained on prod-api', detail: 'node-c2 is cordoned for kernel maintenance', at: now - 5 * 3_600_000, tone: 'draining', route: { page: 'services', serviceId: fleet[0].id } },
    { id: 'n4', title: 'Budget at 72%', detail: 'Spending is on track to stay within budget this month', at: now - 26 * 3_600_000, tone: 'warning', route: { page: 'billing' } },
  ];

  if (scenario === 'stress') {
    for (let index = 0; index < 60; index += 1) {
      list.push({ id: `n-stress-${index}`, title: index % 7 === 0 ? 'Уведомление о плановом обслуживании узлов кластера с очень длинным названием' : `Alert fired on ${fleet[index % fleet.length].name}`, detail: 'CPU above 90% for 5 minutes', at: now - (index + 30) * 3_600_000, tone: 'warning', route: { page: 'activity' } });
    }
  }

  return list;
};
