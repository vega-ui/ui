import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from 'react';
import {
  DAY,
  machineTypes,
  provisionSteps,
  type Api,
  type Cluster,
  type ClusterRequest,
  type Health,
  type Scenario,
} from '../data';

export type Connection = 'connecting' | 'live' | 'reconnecting' | 'offline';

export type BatchStatus = 'pending' | 'draining' | 'upgrading' | 'verifying' | 'done' | 'failed' | 'reverted';

export type RolloutStatus = 'running' | 'paused' | 'halted' | 'cancelled' | 'rolling-back' | 'rolled-back' | 'completed';

export type RolloutCommand = 'pause' | 'resume' | 'cancel' | 'rollback' | 'retry' | 'skip' | 'dismiss';

export interface RolloutBatch {
  nodes: number
  status: BatchStatus
}

export interface RolloutEvent {
  id: number
  at: number
  text: string
  tone: Health
}

export interface Rollout {
  clusterId: string
  clusterName: string
  from: string
  to: string
  batches: RolloutBatch[]
  current: number
  phaseTicks: number
  status: RolloutStatus
  failedOnce: boolean
  startedAt: number
  events: RolloutEvent[]
}

export interface Provision {
  id: string
  request: ClusterRequest
  step: number
  stepTicks: number
  done: boolean
}

export interface Drain {
  moved: number
  total: number
}

export interface NodeOverride {
  health?: Health
  cordoned?: boolean
  rebootTicks?: number
  drained?: boolean
}

export type NodeAction = 'cordon' | 'uncordon' | 'drain' | 'reboot';

export type FleetState =
  | { status: 'loading' }
  | { status: 'error', message: string }
  | { status: 'ready', clusters: Cluster[] };

export interface Pulse {
  beat: number
  overrides: Record<string, NodeOverride>
}

export interface ConsoleState {
  scenario: Scenario
  clock: number
  tick: number
  asOf: number | null
  connection: Connection
  since: number
  dropped: boolean
  retrying: boolean
  fleet: FleetState
  fleetAttempt: number
  rollouts: Record<string, Rollout>
  provisions: Provision[]
  drains: Record<string, Drain>
  pulse: Pulse
}

type Action =
  | { type: 'tick', now: number }
  | { type: 'reconnect' }
  | { type: 'fleet-loaded', clusters: Cluster[] }
  | { type: 'fleet-failed', message: string }
  | { type: 'fleet-retry' }
  | { type: 'remove-clusters', ids: string[] }
  | { type: 'update-cluster', cluster: Cluster }
  | { type: 'start-rollout', cluster: Cluster, to: string }
  | { type: 'rollout', clusterId: string, command: RolloutCommand }
  | { type: 'provision', id: string, request: ClusterRequest }
  | { type: 'dismiss-provision', id: string }
  | { type: 'node', nodeId: string, action: NodeAction, pods: number };

export type ConsoleDispatch = Dispatch<Action>;

const PHASE_TICKS = 2;
const STEP_TICKS = 3;

const phaseAfter: Partial<Record<BatchStatus, BatchStatus>> = {
  pending: 'draining',
  draining: 'upgrading',
  upgrading: 'verifying',
};

const batchCount = (nodes: number) => {
  if (nodes > 1_000) return 16;
  return Math.min(nodes, 6);
};

const createBatches = (nodes: number): RolloutBatch[] => {
  const count = batchCount(nodes);
  const size = Math.floor(nodes / count);
  const extra = nodes % count;
  return Array.from({ length: count }, (_, index) => ({ nodes: size + (index < extra ? 1 : 0), status: 'pending' }));
};

const haltBatch = (rollout: Rollout) => Math.min(2, rollout.batches.length - 1);

const withEvent = (rollout: Rollout, text: string, tone: Health, now: number): Rollout => {
  const id = rollout.events.length === 0 ? 1 : rollout.events[0].id + 1;
  return { ...rollout, events: [{ id, at: now, text, tone }, ...rollout.events].slice(0, 40) };
};

const setBatch = (rollout: Rollout, index: number, status: BatchStatus): Rollout => ({
  ...rollout,
  batches: rollout.batches.map((batch, position) => (position === index ? { ...batch, status } : batch)),
});

const advanceRunning = (rollout: Rollout, now: number): Rollout => {
  const batch = rollout.batches[rollout.current];
  if (batch === undefined) return { ...rollout, status: 'completed' };

  if (rollout.phaseTicks + 1 < PHASE_TICKS && batch.status !== 'pending') {
    return { ...rollout, phaseTicks: rollout.phaseTicks + 1 };
  }

  const next = phaseAfter[batch.status];
  const label = `Batch ${rollout.current + 1}`;

  if (next !== undefined) {
    const updated = { ...setBatch(rollout, rollout.current, next), phaseTicks: 0 };
    if (next === 'draining') return withEvent(updated, `${label}: draining ${batch.nodes} nodes`, 'draining', now);
    if (next === 'verifying') return withEvent(updated, `${label}: running health checks`, 'healthy', now);
    return updated;
  }

  if (rollout.current === haltBatch(rollout) && !rollout.failedOnce) {
    const halted = { ...setBatch(rollout, rollout.current, 'failed'), status: 'halted' as const, failedOnce: true, phaseTicks: 0 };
    return withEvent(halted, `${label}: health check failed, rollout halted`, 'critical', now);
  }

  const done = { ...setBatch(rollout, rollout.current, 'done'), current: rollout.current + 1, phaseTicks: 0 };
  const finished = withEvent(done, `${label}: ${batch.nodes} nodes on ${rollout.to}`, 'healthy', now);
  if (finished.current < finished.batches.length) return finished;

  return withEvent({ ...finished, status: 'completed' }, `All nodes run ${rollout.to}`, 'healthy', now);
};

const advanceRollback = (rollout: Rollout, now: number): Rollout => {
  if (rollout.phaseTicks + 1 < PHASE_TICKS) return { ...rollout, phaseTicks: rollout.phaseTicks + 1 };

  let index = -1;
  rollout.batches.forEach((batch, position) => {
    if (batch.status === 'done') index = position;
  });

  if (index === -1) return withEvent({ ...rollout, status: 'rolled-back', phaseTicks: 0 }, `All nodes are back on ${rollout.from}`, 'healthy', now);

  const reverted = { ...setBatch(rollout, index, 'reverted'), phaseTicks: 0 };
  return withEvent(reverted, `Batch ${index + 1}: returned to ${rollout.from}`, 'draining', now);
};

const advanceRollout = (rollout: Rollout, now: number) => {
  if (rollout.status === 'running') return advanceRunning(rollout, now);
  if (rollout.status === 'rolling-back') return advanceRollback(rollout, now);
  return rollout;
};

const commandRollout = (rollout: Rollout, command: RolloutCommand, now: number): Rollout => {
  const current = rollout.batches[rollout.current];
  const inFlight = current !== undefined && current.status !== 'pending' && current.status !== 'done';

  if (command === 'pause' && rollout.status === 'running') return withEvent({ ...rollout, status: 'paused' }, 'Paused by Alex Morgan', 'warning', now);
  if (command === 'resume' && rollout.status === 'paused') return withEvent({ ...rollout, status: 'running' }, 'Resumed', 'healthy', now);
  if (command === 'retry' && rollout.status === 'halted') {
    return withEvent({ ...setBatch(rollout, rollout.current, 'verifying'), status: 'running', phaseTicks: 0 }, `Batch ${rollout.current + 1}: retrying health checks`, 'healthy', now);
  }
  if (command === 'skip' && rollout.status === 'halted') {
    const skipped = { ...setBatch(rollout, rollout.current, 'done'), current: rollout.current + 1, status: 'running' as const, phaseTicks: 0 };
    return withEvent(skipped, `Batch ${rollout.current + 1}: continued despite failed checks`, 'warning', now);
  }
  if (command === 'cancel') {
    const cancelled = inFlight ? setBatch(rollout, rollout.current, 'pending') : rollout;
    return withEvent({ ...cancelled, status: 'cancelled' }, 'Cancelled. Upgraded batches keep the new version.', 'warning', now);
  }
  if (command === 'rollback') {
    const stopped = inFlight ? setBatch(rollout, rollout.current, 'reverted') : rollout;
    return withEvent({ ...stopped, status: 'rolling-back', phaseTicks: 0 }, `Rolling back to ${rollout.from}`, 'draining', now);
  }
  return rollout;
};

const setClusters = (state: ConsoleState, change: (clusters: Cluster[]) => Cluster[]): ConsoleState => {
  if (state.fleet.status !== 'ready') return state;
  return { ...state, fleet: { status: 'ready', clusters: change(state.fleet.clusters) } };
};

const clusterFromRequest = (id: string, request: ClusterRequest): Cluster => {
  const nodeCount = request.pools.reduce((sum, pool) => sum + pool.count, 0);
  const cost = request.pools.reduce((sum, pool) => sum + (machineTypes.find((item) => item.id === pool.machine)?.price ?? 0) * pool.count, 0);

  return {
    id,
    name: request.name,
    region: request.region,
    zones: request.zones,
    version: '1.31.2',
    health: 'healthy',
    environment: 'production',
    nodeCount,
    createdAt: Date.now(),
    monthlyCost: cost,
    seed: 9000 + nodeCount,
    cpuBase: 0.14,
    memoryBase: 0.28,
    labels: ['env:production'],
    autoscaling: { enabled: false, min: nodeCount, max: nodeCount * 2, targetCpu: 65 },
    maintenance: { day: 'sun', start: '02:00', hours: 4 },
  };
};

const advanceProvisions = (state: ConsoleState): ConsoleState => {
  let next = state;
  const provisions = state.provisions.map((provision) => {
    if (provision.done) return provision;
    if (provision.stepTicks + 1 < STEP_TICKS) return { ...provision, stepTicks: provision.stepTicks + 1 };
    if (provision.step + 1 < provisionSteps.length) return { ...provision, step: provision.step + 1, stepTicks: 0 };

    next = setClusters(next, (clusters) => [clusterFromRequest(provision.id, provision.request), ...clusters]);
    return { ...provision, step: provisionSteps.length, done: true };
  });

  return { ...next, provisions };
};

const advanceNodes = (state: ConsoleState): ConsoleState => {
  const drains: Record<string, Drain> = {};
  let overrides = state.pulse.overrides;
  let changed = false;

  for (const [nodeId, drain] of Object.entries(state.drains)) {
    const moved = Math.min(drain.total, drain.moved + Math.max(1, Math.ceil(drain.total / 6)));
    if (moved < drain.total) {
      drains[nodeId] = { ...drain, moved };
      continue;
    }
    overrides = { ...overrides, [nodeId]: { ...overrides[nodeId], health: 'draining', cordoned: true, drained: true } };
    changed = true;
  }

  for (const [nodeId, override] of Object.entries(overrides)) {
    if (override.rebootTicks === undefined) continue;
    const remaining = override.rebootTicks - 1;
    const updated: NodeOverride = remaining > 0 ? { ...override, rebootTicks: remaining } : { ...override, rebootTicks: undefined, health: 'healthy' };
    overrides = { ...overrides, [nodeId]: updated };
    changed = true;
  }

  const beat = Math.floor(state.tick / 5);
  const pulse = changed || beat !== state.pulse.beat ? { beat, overrides } : state.pulse;
  return { ...state, drains, pulse };
};

const advanceLive = (state: ConsoleState, now: number): ConsoleState => {
  const rollouts: Record<string, Rollout> = {};
  let next: ConsoleState = { ...state, tick: state.tick + 1, asOf: now };

  for (const [id, rollout] of Object.entries(state.rollouts)) {
    const advanced = advanceRollout(rollout, now);
    rollouts[id] = advanced;
    if (advanced.status === 'completed' && rollout.status !== 'completed') {
      next = setClusters(next, (clusters) => clusters.map((cluster) => (cluster.id === id ? { ...cluster, version: rollout.to } : cluster)));
    }
  }

  next = { ...next, rollouts };
  return advanceNodes(advanceProvisions(next));
};

const nextConnection = (state: ConsoleState): Pick<ConsoleState, 'connection' | 'since' | 'dropped' | 'retrying'> => {
  const { connection, clock, scenario } = state;
  const elapsed = clock - state.since;

  if (scenario === 'loading') return state;
  if (connection === 'connecting') return { ...state, connection: 'live', since: clock };
  if (scenario === 'error' && connection === 'live' && !state.dropped && clock >= 8) {
    return { ...state, connection: 'reconnecting', since: clock, dropped: true };
  }
  if (connection === 'reconnecting' && state.retrying && elapsed >= 2) return { ...state, connection: 'live', since: clock, retrying: false };
  if (connection === 'reconnecting' && !state.retrying && elapsed >= 4) return { ...state, connection: 'offline', since: clock };
  return state;
};

const tickState = (state: ConsoleState, now: number): ConsoleState => {
  const clocked = { ...state, clock: state.clock + 1 };
  const updated = { ...clocked, ...nextConnection(clocked) };
  if (updated.connection !== 'live') return updated;
  return advanceLive(updated, now);
};

const reduce = (state: ConsoleState, action: Action): ConsoleState => {
  const now = Date.now();

  if (action.type === 'tick') return tickState(state, action.now);
  if (action.type === 'reconnect') {
    if (state.connection === 'live') return state;
    return { ...state, connection: 'reconnecting', since: state.clock, retrying: true };
  }
  if (action.type === 'fleet-loaded') return { ...state, fleet: { status: 'ready', clusters: action.clusters } };
  if (action.type === 'fleet-failed') return { ...state, fleet: { status: 'error', message: action.message } };
  if (action.type === 'fleet-retry') return { ...state, fleet: { status: 'loading' }, fleetAttempt: state.fleetAttempt + 1 };
  if (action.type === 'remove-clusters') return setClusters(state, (clusters) => clusters.filter((cluster) => !action.ids.includes(cluster.id)));
  if (action.type === 'update-cluster') return setClusters(state, (clusters) => clusters.map((cluster) => (cluster.id === action.cluster.id ? action.cluster : cluster)));
  if (action.type === 'start-rollout') {
    const rollout: Rollout = {
      clusterId: action.cluster.id,
      clusterName: action.cluster.name,
      from: action.cluster.version,
      to: action.to,
      batches: createBatches(action.cluster.nodeCount),
      current: 0,
      phaseTicks: 0,
      status: 'running',
      failedOnce: false,
      startedAt: now,
      events: [],
    };
    return { ...state, rollouts: { ...state.rollouts, [action.cluster.id]: withEvent(rollout, `Upgrade to ${action.to} started`, 'healthy', now) } };
  }
  if (action.type === 'rollout') {
    const rollout = state.rollouts[action.clusterId];
    if (rollout === undefined) return state;
    if (action.command === 'dismiss') {
      const rollouts = { ...state.rollouts };
      delete rollouts[action.clusterId];
      return { ...state, rollouts };
    }
    return { ...state, rollouts: { ...state.rollouts, [action.clusterId]: commandRollout(rollout, action.command, now) } };
  }
  if (action.type === 'provision') {
    return { ...state, provisions: [...state.provisions, { id: action.id, request: action.request, step: 0, stepTicks: 0, done: false }] };
  }
  if (action.type === 'dismiss-provision') return { ...state, provisions: state.provisions.filter((item) => item.id !== action.id) };

  const overrides = state.pulse.overrides;
  const current = overrides[action.nodeId] ?? {};

  if (action.action === 'drain') {
    return {
      ...state,
      drains: { ...state.drains, [action.nodeId]: { moved: 0, total: action.pods } },
      pulse: { ...state.pulse, overrides: { ...overrides, [action.nodeId]: { ...current, health: 'draining', cordoned: true } } },
    };
  }

  let override: NodeOverride = { ...current, cordoned: action.action === 'cordon' };
  if (action.action === 'reboot') override = { ...current, health: 'offline', rebootTicks: 5 };
  return { ...state, pulse: { ...state.pulse, overrides: { ...overrides, [action.nodeId]: override } } };
};

const createState = (scenario: Scenario): ConsoleState => ({
  scenario,
  clock: 0,
  tick: 0,
  asOf: null,
  connection: 'connecting',
  since: 0,
  dropped: false,
  retrying: false,
  fleet: { status: 'loading' },
  fleetAttempt: 0,
  rollouts: {},
  provisions: [],
  drains: {},
  pulse: { beat: 0, overrides: {} },
});

const LiveContext = createContext<ConsoleState | null>(null);
const FleetContext = createContext<FleetState>({ status: 'loading' });
const PulseContext = createContext<Pulse>({ beat: 0, overrides: {} });
const DispatchContext = createContext<ConsoleDispatch>(() => undefined);

export const useLive = () => {
  const state = useContext(LiveContext);
  if (state === null) throw new Error('useLive must be used inside the cloud console');
  return state;
};

export const useFleet = () => useContext(FleetContext);

export const usePulse = () => useContext(PulseContext);

export const useConsoleDispatch = () => useContext(DispatchContext);

export const useClusters = () => {
  const fleet = useFleet();
  return fleet.status === 'ready' ? fleet.clusters : [];
};

interface LiveProviderProps {
  api: Api
  children: ReactNode
}

export function LiveProvider({ api, children }: LiveProviderProps) {
  const [state, dispatch] = useReducer(reduce, api.scenario, createState);

  useEffect(() => {
    const interval = setInterval(() => dispatch({ type: 'tick', now: Date.now() }), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let active = true;
    api.loadFleet().then(
      (clusters) => {
        if (active) dispatch({ type: 'fleet-loaded', clusters });
      },
      (error: Error) => {
        if (active) dispatch({ type: 'fleet-failed', message: error.message });
      },
    );
    return () => {
      active = false;
    };
  }, [api, state.fleetAttempt]);

  return (
    <DispatchContext.Provider value={dispatch}>
      <FleetContext.Provider value={state.fleet}>
        <PulseContext.Provider value={state.pulse}>
          <LiveContext.Provider value={state}>{children}</LiveContext.Provider>
        </PulseContext.Provider>
      </FleetContext.Provider>
    </DispatchContext.Provider>
  );
}

export const nodeHealthOf = (health: Health, override: NodeOverride | undefined): Health => override?.health ?? health;

export const isLive = (connection: Connection) => connection === 'live';

export const daysSince = (time: number) => Math.max(0, Math.floor((Date.now() - time) / DAY));
