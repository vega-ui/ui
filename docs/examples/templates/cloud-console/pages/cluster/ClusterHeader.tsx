import { useId, useState } from 'react';
import {
  Badge,
  Button,
  Heading,
  Icon,
  Menu,
  MenuContent,
  MenuItem,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
  Separator,
  Skeleton,
  Text,
} from '@vega-ui/react';
import { ArrowUpCircleIcon, CheckIcon, ChevronsUpDownIcon, CopyIcon, EllipsisIcon, RotateCwIcon, Trash2Icon } from '@vega-ui/icons';
import { LATEST_VERSION, type Cluster, type ClusterTab } from '../../data';
import { useConsole } from '../../lib/context';
import { clusterCpu, clusterMemory } from '../../lib/fleet';
import { useClusters, useLive } from '../../lib/store';
import { useClusterActions } from '../../lib/useClusterActions';
import { compactMoney, count, mediumDate, money, percent } from '../../format';
import { Status } from '../../parts/common';
import { DeleteDialog } from '../clusters/DeleteDialog';

function LiveStats({ cluster }: { cluster: Cluster }) {
  const { tick, connection } = useLive();
  const cpu = clusterCpu(cluster, tick);
  const memory = clusterMemory(cluster, tick);
  const pods = cluster.health === 'offline' ? 0 : Math.round(cluster.nodeCount * (17 + Math.sin((tick + cluster.seed) / 5) * 0.8));

  const stats = [
    { label: 'Nodes', value: count.format(cluster.nodeCount) },
    { label: 'CPU', value: percent.format(cpu), live: true },
    { label: 'Memory', value: percent.format(memory), live: true },
    { label: 'Pods', value: count.format(pods), live: true },
    { label: 'Cost / mo', value: cluster.monthlyCost >= 1_000_000 ? compactMoney.format(cluster.monthlyCost) : money.format(cluster.monthlyCost) },
  ];

  return (
    <dl className='cloudConsoleStats' data-stale={connection !== 'live' || undefined}>
      {stats.map((stat) => (
        <div key={stat.label} className='cloudConsoleStat'>
          <Text asChild textStyle='caption' className='cloudConsoleMuted'><dt>{stat.label}</dt></Text>
          <Text asChild textStyle='label-lg' className={`cloudConsoleNumeric ${stat.live ? 'cloudConsoleLiveValue' : ''}`}><dd>{stat.value}</dd></Text>
        </div>
      ))}
    </dl>
  );
}

function RolloutBadge({ cluster }: { cluster: Cluster }) {
  const { rollouts } = useLive();
  const rollout = rollouts[cluster.id];
  if (rollout === undefined || rollout.status === 'completed' || rollout.status === 'rolled-back') return <Status health={cluster.health} />;
  if (rollout.status === 'halted') return <Badge variant='error'>Upgrade halted</Badge>;
  if (rollout.status === 'paused') return <Badge variant='warning'>Upgrade paused</Badge>;
  return <Badge variant='info'>Upgrading to {rollout.to}</Badge>;
}

function ClusterSwitcher({ cluster }: { cluster: Cluster }) {
  const { navigate } = useConsole();
  const clusters = useClusters();
  const headingId = useId();
  const nearby = clusters.filter((item) => item.region === cluster.region).slice(0, 10);

  return (
    <Menu placement='bottom-start' size='sm'>
      <MenuTrigger asChild>
        <Button square size='sm' variant='secondary' appearance='transparent' aria-label='Switch cluster'>
          <Icon size='sm'><ChevronsUpDownIcon /></Icon>
        </Button>
      </MenuTrigger>
      <MenuContent className='cloudConsoleSwitcher'>
        <MenuRadioGroup aria-labelledby={headingId} value={cluster.id} onChangeValue={(id) => navigate({ page: 'service', serviceId: id })}>
          <Text id={headingId} textStyle='caption' className='cloudConsoleMenuHeading'>Clusters in {cluster.region}</Text>
          {nearby.map((item) => (
            <MenuRadioItem key={item.id} value={item.id} keepOpen={false} label={item.name}>
              <MenuItemIndicator><CheckIcon /></MenuItemIndicator>
              <span className='cloudConsoleTruncate'>{item.name}</span>
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
        <Separator />
        <MenuItem onClick={() => navigate({ page: 'services', filter: 'clusters' })}>All clusters…</MenuItem>
      </MenuContent>
    </Menu>
  );
}

interface ClusterHeaderProps {
  cluster: Cluster
  onTab(tab: ClusterTab): void
}

export function ClusterHeader({ cluster, onTab }: ClusterHeaderProps) {
  const { navigate, notify } = useConsole();
  const actions = useClusterActions();
  const [deleting, setDeleting] = useState(false);
  const { rollouts } = useLive();
  const upgrading = rollouts[cluster.id] !== undefined;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cluster.id);
      notify({ tone: 'success', title: 'Cluster ID copied', description: cluster.id });
    } catch {
      notify({ tone: 'error', title: 'Could not copy', description: cluster.id });
    }
  };

  const remove = async (clusters: Cluster[]) => {
    await actions.remove(clusters);
    navigate({ page: 'services', filter: 'clusters' });
  };

  return (
    <div className='cloudConsoleClusterHeader'>
      <div className='cloudConsolePageHeader'>
        <div className='cloudConsoleStack cloudConsoleShrink'>
          <div className='cloudConsoleRow'>
            <Heading as='h1' textStyle='title' className='cloudConsoleClamp'>{cluster.name}</Heading>
            <ClusterSwitcher cluster={cluster} />
          </div>
          <div className='cloudConsoleRow cloudConsoleWrap cloudConsoleMeta'>
            <RolloutBadge cluster={cluster} />
            <Text textStyle='body-sm' className='cloudConsoleMuted cloudConsoleNumeric'>
              {cluster.version} · {cluster.region} · {cluster.zones.length} zones · created {mediumDate.format(cluster.createdAt)}
            </Text>
          </div>
        </div>
        <div className='cloudConsoleActions'>
          {cluster.version !== LATEST_VERSION && !upgrading && (
            <Button size='sm' variant='primary' appearance='ghost' onClick={() => onTab('rollout')}>
              <Icon size='sm'><ArrowUpCircleIcon /></Icon>
              Upgrade to {LATEST_VERSION}
            </Button>
          )}
          <Menu placement='bottom-end' size='sm'>
            <MenuTrigger asChild>
              <Button square size='sm' variant='secondary' appearance='ghost' aria-label='More cluster actions'>
                <Icon size='sm'><EllipsisIcon /></Icon>
              </Button>
            </MenuTrigger>
            <MenuContent>
              <MenuItem onClick={() => actions.restart([cluster])} disabled={cluster.health === 'offline'}>
                <Icon size='sm'><RotateCwIcon /></Icon>
                Restart all nodes
              </MenuItem>
              <MenuItem onClick={copy}>
                <Icon size='sm'><CopyIcon /></Icon>
                Copy cluster ID
              </MenuItem>
              <Separator />
              <MenuItem onClick={() => setDeleting(true)} className='cloudConsoleDangerText'>
                <Icon size='sm'><Trash2Icon /></Icon>
                Delete cluster…
              </MenuItem>
            </MenuContent>
          </Menu>
        </div>
      </div>
      <LiveStats cluster={cluster} />
      <DeleteDialog clusters={[cluster]} confirmName open={deleting} onChangeOpen={setDeleting} onDelete={remove} />
    </div>
  );
}

export function ClusterHeaderSkeleton() {
  return (
    <div className='cloudConsoleClusterHeader'>
      <div className='cloudConsoleStack'>
        <Heading as='h1' textStyle='title'><Skeleton>prod-workers</Skeleton></Heading>
        <Text textStyle='body-sm'><Skeleton>1.30.4 · eu-1 · 3 zones · created Jan 01, 2026</Skeleton></Text>
      </div>
      <dl className='cloudConsoleStats'>
        {['Nodes', 'CPU', 'Memory', 'Pods', 'Cost / mo'].map((label) => (
          <div key={label} className='cloudConsoleStat'>
            <Text asChild textStyle='caption' className='cloudConsoleMuted'><dt>{label}</dt></Text>
            <Text asChild textStyle='label-lg'><dd><Skeleton>0,000</Skeleton></dd></Text>
          </div>
        ))}
      </dl>
    </div>
  );
}
