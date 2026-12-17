import { useState } from 'react';
import { Button, Icon, Tabs, TabsList, TabsPanel, TabsTab } from '@vega-ui/react';
import { ServerOffIcon } from '@vega-ui/icons';
import type { Cluster, ClusterNode, ClusterTab } from '../data';
import { useConsole } from '../lib/context';
import { useConsoleDispatch, useFleet } from '../lib/store';
import { useLoader } from '../lib/useResource';
import { EmptyState, ErrorState } from '../parts/common';
import { ClusterHeader, ClusterHeaderSkeleton } from './cluster/ClusterHeader';
import { ConsoleTab } from './cluster/ConsoleTab';
import { LogsTab } from './cluster/LogsTab';
import { NodeDetails } from './cluster/NodeDetails';
import { NodesTab } from './cluster/NodesTab';
import { RolloutTab } from './cluster/RolloutTab';
import { SettingsTab } from './cluster/SettingsTab';
import { TopologyTab } from './cluster/TopologyTab';
import { WorkloadsTab } from './cluster/WorkloadsTab';

const tabs: { id: ClusterTab, label: string }[] = [
  { id: 'topology', label: 'Topology' },
  { id: 'nodes', label: 'Nodes' },
  { id: 'workloads', label: 'Workloads' },
  { id: 'rollout', label: 'Rolling update' },
  { id: 'logs', label: 'Logs' },
  { id: 'console', label: 'Console' },
  { id: 'settings', label: 'Settings' },
];

const filling: ClusterTab[] = ['nodes', 'logs', 'console'];

interface ClusterBodyProps {
  cluster: Cluster
  tab?: string
  onChangeTab(tab: ClusterTab): void
}

function ClusterBody({ cluster, tab: routeTab, onChangeTab: setTab }: ClusterBodyProps) {
  const { api } = useConsole();
  const tab = tabs.find((item) => item.id === routeTab)?.id ?? 'topology';
  const [nodeId, setNodeId] = useState<string | null>(null);
  const [consoleNode, setConsoleNode] = useState<string | null>(null);
  const nodes = useLoader(() => api.loadNodes(cluster), cluster.id);
  const list = nodes.state.status === 'ready' ? nodes.state.data : null;
  const node = list?.find((item) => item.id === nodeId) ?? null;

  const openConsole = (target: ClusterNode) => {
    setNodeId(null);
    setConsoleNode(target.id);
    setTab('console');
  };

  const panel = (id: ClusterTab) => {
    if (id !== tab) return null;
    if (nodes.state.status === 'error' && (id === 'topology' || id === 'nodes' || id === 'console')) {
      return <ErrorState title='Nodes could not be loaded' message={nodes.state.message} onRetry={nodes.retry} />;
    }
    if (id === 'topology') return <TopologyTab cluster={cluster} nodes={list} selected={nodeId} onSelect={setNodeId} />;
    if (id === 'nodes') return <NodesTab nodes={list} selected={nodeId} onSelect={setNodeId} />;
    if (id === 'workloads') return <WorkloadsTab cluster={cluster} />;
    if (id === 'rollout') return <RolloutTab cluster={cluster} />;
    if (id === 'logs') return <LogsTab cluster={cluster} />;
    if (id === 'console') return <ConsoleTab cluster={cluster} nodes={list} nodeId={consoleNode} onChangeNode={setConsoleNode} />;
    return <SettingsTab cluster={cluster} />;
  };

  return (
    <div className={`cloudConsolePage ${filling.includes(tab) ? 'cloudConsoleClusterFill' : ''}`}>
      <ClusterHeader cluster={cluster} onTab={setTab} />
      <Tabs size='sm' value={tab} onChangeValue={(next) => setTab(next as ClusterTab)} className='cloudConsoleClusterTabs'>
        <div className='cloudConsoleTabsScroll'>
          <TabsList aria-label={`${cluster.name} sections`}>
            {tabs.map((item) => <TabsTab key={item.id} value={item.id}>{item.label}</TabsTab>)}
          </TabsList>
        </div>
        {tabs.map((item) => (
          <TabsPanel key={item.id} value={item.id} className='cloudConsoleTabPanel'>
            <div className='cloudConsoleTabBody'>{panel(item.id)}</div>
          </TabsPanel>
        ))}
      </Tabs>
      <NodeDetails cluster={cluster} node={node} onClose={() => setNodeId(null)} onConsole={openConsole} />
    </div>
  );
}

interface ClusterPageProps {
  clusterId: string
  tab?: string
  onChangeTab(tab: ClusterTab): void
}

export function ClusterPage({ clusterId, tab, onChangeTab }: ClusterPageProps) {
  const { navigate } = useConsole();
  const fleet = useFleet();
  const dispatch = useConsoleDispatch();

  if (fleet.status === 'loading') {
    return (
      <div className='cloudConsolePage' aria-busy='true'>
        <ClusterHeaderSkeleton />
      </div>
    );
  }

  if (fleet.status === 'error') {
    return (
      <div className='cloudConsolePage'>
        <ErrorState title='The cluster could not be loaded' message={fleet.message} onRetry={() => dispatch({ type: 'fleet-retry' })} />
      </div>
    );
  }

  const cluster = fleet.clusters.find((item) => item.id === clusterId);
  if (cluster === undefined) {
    return (
      <div className='cloudConsolePage'>
        <div className='cloudConsolePanel'>
          <EmptyState
            icon={<ServerOffIcon />}
            title='This cluster no longer exists'
            description='It was deleted or you followed an old link. Other clusters are still running.'
            action={(
              <Button size='sm' variant='secondary' appearance='ghost' onClick={() => navigate({ page: 'services', filter: 'clusters' })}>
                <Icon size='sm'><ServerOffIcon /></Icon>
                All clusters
              </Button>
            )}
          />
        </div>
      </div>
    );
  }

  return <ClusterBody key={cluster.id} cluster={cluster} tab={tab} onChangeTab={onChangeTab} />;
}
