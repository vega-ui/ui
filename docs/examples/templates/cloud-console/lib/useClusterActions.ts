import { LATEST_VERSION, type Cluster } from '../data';
import { useConsole } from './context';
import { useConsoleDispatch, useLive } from './store';
import { plural } from '../format';

export function useClusterActions() {
  const { api, notify } = useConsole();
  const dispatch = useConsoleDispatch();
  const { rollouts } = useLive();

  const nameOf = (clusters: Cluster[]) => (clusters.length === 1 ? clusters[0].name : plural(clusters.length, 'cluster'));

  const restart = async (clusters: Cluster[]) => {
    try {
      await api.clusterAction(clusters.map((cluster) => cluster.id), 'restart');
      notify({
        tone: 'success',
        title: `Restarting ${nameOf(clusters)}`,
        description: 'Nodes restart one zone at a time. Workloads stay available.',
        action: { label: 'Undo', onAction: () => notify({ tone: 'info', title: 'Restart stopped', description: 'Nodes that already restarted keep running.' }) },
      });
    } catch (error) {
      notify({ tone: 'error', title: 'Restart not started', description: error instanceof Error ? error.message : undefined, action: { label: 'Retry', onAction: () => restart(clusters) } });
    }
  };

  const scale = async (cluster: Cluster, nodeCount: number) => {
    try {
      dispatch({ type: 'update-cluster', cluster: await api.saveSettings({ ...cluster, nodeCount }) });
      notify({
        tone: 'success',
        title: `${cluster.name} now has ${plural(nodeCount, 'node')}`,
        action: { label: 'Undo', onAction: () => scale({ ...cluster, nodeCount }, cluster.nodeCount) },
      });
    } catch (error) {
      notify({ tone: 'error', title: 'Nodes were not changed', description: error instanceof Error ? error.message : undefined, action: { label: 'Retry', onAction: () => scale(cluster, nodeCount) } });
    }
  };

  const upgradable = (clusters: Cluster[]) => clusters.filter((cluster) => {
    const rollout = rollouts[cluster.id];
    const busy = rollout !== undefined && rollout.status !== 'completed' && rollout.status !== 'rolled-back';
    return cluster.version !== LATEST_VERSION && cluster.health !== 'offline' && !busy;
  });

  const upgrade = async (clusters: Cluster[]) => {
    const targets = upgradable(clusters);
    if (targets.length === 0) {
      notify({ tone: 'info', title: 'Nothing to upgrade', description: `Selected clusters already run ${LATEST_VERSION}, are offline or are upgrading.` });
      return;
    }

    try {
      await api.clusterAction(targets.map((cluster) => cluster.id), 'upgrade');
      for (const cluster of targets) dispatch({ type: 'start-rollout', cluster, to: LATEST_VERSION });
      notify({ tone: 'success', title: `Upgrading ${nameOf(targets)} to ${LATEST_VERSION}`, description: 'Nodes are replaced in batches. Follow progress on the Rolling update tab.' });
    } catch (error) {
      notify({ tone: 'error', title: 'Upgrade not started', description: error instanceof Error ? error.message : undefined, action: { label: 'Retry', onAction: () => upgrade(clusters) } });
    }
  };

  const remove = async (clusters: Cluster[]) => {
    await api.clusterAction(clusters.map((cluster) => cluster.id), 'delete');
    dispatch({ type: 'remove-clusters', ids: clusters.map((cluster) => cluster.id) });
    notify({ tone: 'success', title: `Deleted ${nameOf(clusters)}`, description: 'Nodes and volumes are released within a few minutes.' });
  };

  return { restart, scale, upgrade, remove, upgradable };
}
