import { wave, type Cluster, type Health } from '../data';
import type { Scope } from './context';

export const inScope = (clusters: Cluster[], scope: Scope) => {
  if (scope === 'all') return clusters;
  return clusters.filter((cluster) => cluster.region === scope);
};

export const clusterCpu = (cluster: Cluster, tick: number) => {
  if (cluster.health === 'offline') return 0;
  return wave(cluster.seed, tick, cluster.cpuBase, 0.08);
};

export const clusterMemory = (cluster: Cluster, tick: number) => {
  if (cluster.health === 'offline') return 0;
  return wave(cluster.seed + 1, tick, cluster.memoryBase, 0.03);
};

const healthOrder: Health[] = ['critical', 'warning', 'draining', 'offline', 'healthy'];

export const byHealth = (left: Cluster, right: Cluster) => healthOrder.indexOf(left.health) - healthOrder.indexOf(right.health);

export const healthCounts = (clusters: Cluster[]) => {
  const counts: Record<Health, number> = { healthy: 0, warning: 0, critical: 0, draining: 0, offline: 0 };
  for (const cluster of clusters) counts[cluster.health] += 1;
  return counts;
};

export interface FleetProfile {
  seed: number
  cpu: number
  memory: number
  nodes: number
}

export const fleetProfile = (clusters: Cluster[], scope: Scope): FleetProfile => {
  const running = clusters.filter((cluster) => cluster.health !== 'offline');
  const nodes = running.reduce((sum, cluster) => sum + cluster.nodeCount, 0);
  const weight = Math.max(1, nodes);
  const cpu = running.reduce((sum, cluster) => sum + cluster.cpuBase * cluster.nodeCount, 0) / weight;
  const memory = running.reduce((sum, cluster) => sum + cluster.memoryBase * cluster.nodeCount, 0) / weight;
  const seed = scope === 'all' ? 11 : scope.charCodeAt(0) * 7 + scope.charCodeAt(3);

  return { seed, cpu: nodes === 0 ? 0 : cpu, memory: nodes === 0 ? 0 : memory, nodes };
};
