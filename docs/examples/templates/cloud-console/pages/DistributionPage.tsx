import { useState } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Button,
  Heading,
  Icon,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Progress,
  ProgressTrack,
  Separator,
  Skeleton,
  Spinner,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
  Text,
} from '@vega-ui/react';
import { CircleAlertIcon, CopyIcon, EllipsisIcon, PowerIcon, RocketIcon, RotateCwIcon } from '@vega-ui/icons';
import {
  configProblems,
  distributionStatus,
  getEdgeLogLine,
  priceClasses,
  propagation,
  trafficOf,
  type Distribution,
  type DistributionConfig,
} from '../cdn';
import { useConsole } from '../lib/context';
import { useLive } from '../lib/store';
import { compactCount, decimal, mediumDate, percent, plural } from '../format';
import { Dot, ErrorState, PageHeader } from '../parts/common';
import { CachingTab } from './cdn/CachingTab';
import { EdgeRulesTab } from './cdn/EdgeRulesTab';
import { OptimizationTab } from './cdn/OptimizationTab';
import { OriginsTab } from './cdn/OriginsTab';
import { CdnOverviewTab } from './cdn/CdnOverviewTab';
import { PurgeTab } from './cdn/PurgeTab';
import { SecurityTab } from './cdn/SecurityTab';
import { CdnSettingsTab } from './cdn/CdnSettingsTab';
import { LogDestinations } from './cdn/LogDestinations';
import { LogsTab } from './cluster/LogsTab';

type CdnTab = 'overview' | 'origins' | 'caching' | 'purge' | 'security' | 'edge' | 'optimization' | 'logs' | 'settings';

const tabs: { id: CdnTab, label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'origins', label: 'Origins' },
  { id: 'caching', label: 'Caching' },
  { id: 'purge', label: 'Purge & prefetch' },
  { id: 'security', label: 'Security' },
  { id: 'edge', label: 'Headers & redirects' },
  { id: 'optimization', label: 'Optimization' },
  { id: 'logs', label: 'Logs' },
  { id: 'settings', label: 'Settings' },
];

const changedSections = (draft: DistributionConfig, config: DistributionConfig) => (Object.keys(draft) as (keyof DistributionConfig)[])
  .filter((key) => JSON.stringify(draft[key]) !== JSON.stringify(config[key])).length;

interface DistributionBodyProps {
  distribution: Distribution
  tab?: string
  onChangeTab(tab: string): void
  onUpdate(distribution: Distribution): void
}

const distributionWords = { deployed: 'Serving', deploying: 'Deploying', disabled: 'Turned off', error: 'Origin errors' };

const statusHealth = { deployed: 'healthy', deploying: 'draining', disabled: 'offline', error: 'critical' } as const;

function DistributionStatusLabel({ distribution, tick }: { distribution: Distribution, tick: number }) {
  const status = distributionStatus(distribution, tick);

  if (status === 'deploying') {
    const progress = propagation(distribution, tick);
    return (
      <span className='cloudConsoleStack cloudConsoleDeployCell'>
        <span className='cloudConsoleStatus'>
          <Spinner size={1} aria-hidden='true' />
          <span className='cloudConsoleNumeric'>Deploying {percent.format(progress)}</span>
        </span>
        <Progress size='sm' value={progress * 100} aria-label={`${distribution.name} propagation`}><ProgressTrack /></Progress>
      </span>
    );
  }

  return (
    <span className='cloudConsoleStatus' data-health={statusHealth[status]}>
      <Dot health={statusHealth[status]} />
      {distributionWords[status]}
    </span>
  );
}

function DistributionBody({ distribution, tab: routeTab, onChangeTab: setTab, onUpdate }: DistributionBodyProps) {
  const { cdn, notify, navigate, distributions } = useConsole();
  const { tick, connection } = useLive();
  const tab = tabs.find((item) => item.id === routeTab)?.id ?? 'overview';
  const [draft, setDraft] = useState<DistributionConfig | null>(null);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');
  const config = draft ?? distribution.config;
  const changes = draft === null ? 0 : changedSections(draft, distribution.config);
  const problems = configProblems(config);
  const status = distributionStatus(distribution, tick);
  const progress = propagation(distribution, tick);
  const traffic = trafficOf(distribution, tick);
  const locations = priceClasses.find((item) => item.id === distribution.config.priceClass)?.pops ?? 0;

  const change = (patch: Partial<DistributionConfig>) => {
    setDraft((current) => ({ ...(current ?? distribution.config), ...patch }));
    setFailure('');
  };

  const deploy = async () => {
    if (draft === null || problems.length > 0) return;
    setPending(true);
    setFailure('');
    try {
      const next = await cdn.deploy(distribution.id, draft, tick);
      onUpdate(next);
      setDraft(null);
      setPending(false);
      notify({ tone: 'success', title: 'Deploy started', description: `${distribution.name} propagates to ${locations} edge locations.` });
    } catch (error) {
      setPending(false);
      setFailure(error instanceof Error ? error.message : 'The deploy failed.');
    }
  };

  const toggle = async () => {
    try {
      onUpdate(await cdn.setEnabled(distribution.id, !distribution.enabled, tick));
      notify({ tone: 'success', title: distribution.enabled ? 'Distribution disabled' : 'Distribution enabled', description: distribution.name });
    } catch (error) {
      notify({ tone: 'error', title: 'Nothing changed', description: error instanceof Error ? error.message : '' });
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(distribution.id);
      notify({ tone: 'success', title: 'Distribution ID copied', description: distribution.id });
    } catch {
      notify({ tone: 'error', title: 'Could not copy', description: distribution.id });
    }
  };

  const stats = [
    { label: 'Requests', value: `${compactCount.format(traffic.requests)}/s` },
    { label: 'Bandwidth', value: `${decimal.format(traffic.bandwidth)} Gb/s` },
    { label: 'Hit ratio', value: distribution.enabled ? percent.format(traffic.hitRatio) : '—' },
    { label: '5xx', value: distribution.enabled ? `${decimal.format(traffic.serverErrors * 100)}%` : '—' },
    { label: 'Locations', value: String(locations) },
  ];

  const panel = (id: CdnTab) => {
    const props = { distribution, draft: config, onChange: change };
    if (id === 'overview') return <CdnOverviewTab distribution={distribution} />;
    if (id === 'origins') return <OriginsTab {...props} />;
    if (id === 'caching') return <CachingTab {...props} />;
    if (id === 'purge') return <PurgeTab distribution={distribution} onUpdate={onUpdate} />;
    if (id === 'security') return <SecurityTab {...props} />;
    if (id === 'edge') return <EdgeRulesTab {...props} />;
    if (id === 'optimization') return <OptimizationTab {...props} />;
    if (id === 'logs') {
      return (
        <div className='cloudConsoleCdnLogs'>
          <LogsTab cluster={{ seed: distribution.seed, name: distribution.name, health: distribution.enabled ? 'healthy' : 'offline' }} lineOf={getEdgeLogLine} />
          <LogDestinations {...props} />
        </div>
      );
    }
    return <CdnSettingsTab {...props} onToggle={toggle} onDeleted={() => { if (distributions.state.status === 'ready') distributions.update(distributions.state.data.filter((item) => item.id !== distribution.id)); navigate({ page: 'services', filter: 'cdn' }); }} />;
  };

  return (
    <div className='cloudConsolePage cloudConsoleDistribution'>
      <div className='cloudConsoleClusterHeader'>
        <div className='cloudConsolePageHeader'>
          <div className='cloudConsoleStack cloudConsoleShrink'>
            <Heading as='h1' textStyle='title' className='cloudConsoleClamp cloudConsoleBreak'>{distribution.name}</Heading>
            <div className='cloudConsoleRow cloudConsoleWrap cloudConsoleMeta'>
              <Text textStyle='body-sm'><DistributionStatusLabel distribution={distribution} tick={tick} /></Text>
              <Text textStyle='body-sm' className='cloudConsoleMuted cloudConsoleTruncate'>
                {plural(distribution.config.origins.length, 'origin')} · {plural(distribution.config.domains.length, 'domain')} · created {mediumDate.format(distribution.createdAt)}
              </Text>
            </div>
          </div>
          <div className='cloudConsoleActions'>
            <Button size='sm' variant='secondary' appearance='ghost' onClick={() => setTab('purge')}>
              <Icon size='sm'><RotateCwIcon /></Icon>
              Purge cache
            </Button>
            <Menu placement='bottom-end' size='sm'>
              <MenuTrigger asChild>
                <Button square size='sm' variant='secondary' appearance='ghost' aria-label='More distribution actions'>
                  <Icon size='sm'><EllipsisIcon /></Icon>
                </Button>
              </MenuTrigger>
              <MenuContent>
                <MenuItem onClick={copy}><Icon size='sm'><CopyIcon /></Icon>Copy ID</MenuItem>
                <Separator />
                <MenuItem onClick={toggle}><Icon size='sm'><PowerIcon /></Icon>{distribution.enabled ? 'Disable' : 'Enable'}</MenuItem>
              </MenuContent>
            </Menu>
          </div>
        </div>
        <dl className='cloudConsoleStats' data-stale={connection !== 'live' || undefined}>
          {stats.map((stat) => (
            <div key={stat.label} className='cloudConsoleStat'>
              <Text asChild textStyle='caption' className='cloudConsoleMuted'><dt>{stat.label}</dt></Text>
              <Text asChild textStyle='label-lg' className='cloudConsoleNumeric cloudConsoleLiveValue'><dd>{stat.value}</dd></Text>
            </div>
          ))}
        </dl>
      </div>
      <Tabs size='sm' value={tab} onChangeValue={(next) => setTab(String(next))} className='cloudConsoleClusterTabs'>
        <div className='cloudConsoleTabsScroll'>
          <TabsList aria-label={`${distribution.name} sections`}>
            {tabs.map((item) => <TabsTab key={item.id} value={item.id}>{item.label}</TabsTab>)}
          </TabsList>
        </div>
        {tabs.map((item) => (
          <TabsPanel key={item.id} value={item.id} className='cloudConsoleTabPanel'>
            {item.id === tab && <div className='cloudConsoleTabBody'>{panel(item.id)}</div>}
          </TabsPanel>
        ))}
      </Tabs>
      {(changes > 0 || status === 'deploying' || failure !== '') && (
        <div className='cloudConsoleDeployBar' role='region' aria-label='Deploy'>
          {status === 'deploying' && changes === 0 && (
            <div className='cloudConsoleStack cloudConsoleGrow'>
              <Text textStyle='label-sm' role='status' className='cloudConsoleNumeric'>
                Propagating · {Math.round(progress * locations)} of {locations} edge locations
              </Text>
              <Progress size='sm' value={progress * 100} aria-label='Propagation'><ProgressTrack /></Progress>
            </div>
          )}
          {(changes > 0 || failure !== '') && (
            <>
              <div className='cloudConsoleStack cloudConsoleGrow cloudConsoleShrink'>
                <Text textStyle='label-sm' role='status'>Unsaved changes · {plural(changes, 'setting')}</Text>
                <Text textStyle='caption' className={problems.length > 0 ? 'cloudConsoleDangerText' : 'cloudConsoleMuted'}>
                  {problems[0] ?? 'Deploying rolls the change out to every edge location within a minute.'}
                </Text>
              </div>
              <div className='cloudConsoleActions'>
                <Button size='sm' variant='secondary' appearance='ghost' disabled={pending} onClick={() => { setDraft(null); setFailure(''); }}>Discard</Button>
                <Button variant='primary' appearance='ghost' size='sm' disabled={pending || problems.length > 0 || changes === 0} onClick={deploy}>
                  <Icon size='sm'><RocketIcon /></Icon>
                  {pending ? 'Deploying…' : failure ? 'Retry deploy' : 'Deploy'}
                </Button>
              </div>
            </>
          )}
          {failure !== '' && (
            <Alert variant='error' role='alert' className='cloudConsoleDeployFailure'>
              <AlertIcon><CircleAlertIcon /></AlertIcon>
              <AlertContent>
                <Text>Deploy failed</Text>
                <Text textStyle='body-sm'>{failure}</Text>
              </AlertContent>
            </Alert>
          )}
        </div>
      )}
    </div>
  );
}

function DistributionSkeleton() {
  return (
    <div className='cloudConsolePage' aria-busy='true'>
      <div className='cloudConsoleStack'>
        <Heading as='h1' textStyle='title'><Skeleton>shop.example</Skeleton></Heading>
        <Text textStyle='body-sm'><Skeleton>Deployed · 2 origins · 2 domains</Skeleton></Text>
      </div>
      <Skeleton className='cloudConsoleStatsSkeleton' />
      <Skeleton className='cloudConsolePanelSkeleton' />
    </div>
  );
}

export function DistributionPage({ distributionId, tab, onChangeTab }: { distributionId: string, tab?: string, onChangeTab(tab: string): void }) {
  const { distributions: list } = useConsole();

  if (list.state.status === 'loading') return <DistributionSkeleton />;

  if (list.state.status === 'error') {
    return (
      <div className='cloudConsolePage'>
        <PageHeader title='Distribution' description='Edge configuration and traffic' />
        <ErrorState title='This distribution could not be loaded' message={list.state.message} onRetry={list.retry} />
      </div>
    );
  }

  const all = list.state.data;
  const distribution = all.find((item) => item.id === distributionId);

  if (distribution === undefined) {
    return (
      <div className='cloudConsolePage'>
        <PageHeader title='Distribution not found' description='It may have been deleted.' />
      </div>
    );
  }

  return <DistributionBody key={distribution.id} distribution={distribution} tab={tab} onChangeTab={onChangeTab} onUpdate={(next) => list.update(all.map((item) => (item.id === next.id ? next : item)))} />;
}
