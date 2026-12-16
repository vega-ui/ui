import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Button, Drawer, DrawerContent, Heading, Icon, Menu, MenuContent, MenuItem, MenuTrigger, Skeleton, Text, TextField, TextFieldInput } from '@vega-ui/react';
import { CpuIcon, GlobeIcon, LayersIcon, PlusIcon, SearchIcon, ServerIcon, SparklesIcon, WandSparklesIcon } from '@vega-ui/icons';
import type { AiData } from '../ai';
import type { Distribution } from '../cdn';
import { useConsole, type Route } from '../lib/context';
import { filterOf, serviceTypes, typeLabels, type ServiceType } from '../lib/services';
import { useConsoleDispatch, useFleet, useLive } from '../lib/store';
import { plural } from '../format';
import { history, Sparkline } from '../parts/charts';
import { Dot, EmptyState, ErrorState } from '../parts/common';
import { Segmented } from '../parts/controls';
import { Pager, pageOf } from '../parts/Pager';
import { AiSummary } from './services/AiSummary';
import { Inspector } from './services/Inspector';
import { ServicesLanding } from './services/ServicesLanding';
import { aiRows, byAttention, clusterRow, distributionRow, provisionRow, type ServiceRow } from './services/model';

const PAGE_SIZE = 30;

const groupTitles: Record<ServiceType, string> = { clusters: 'Clusters', cdn: 'CDN distributions', ai: 'AI' };

function NewMenu() {
  const { create } = useConsole();

  return (
    <Menu placement='bottom-end' size='sm'>
      <MenuTrigger asChild>
        <Button size='sm' variant='primary' appearance='ghost'>
          <Icon size='sm'><PlusIcon /></Icon>
          New
        </Button>
      </MenuTrigger>
      <MenuContent>
        <MenuItem onClick={() => create('cluster')}><Icon size='sm'><ServerIcon /></Icon>Cluster</MenuItem>
        <MenuItem onClick={() => create('distribution')}><Icon size='sm'><GlobeIcon /></Icon>CDN distribution</MenuItem>
        <MenuItem onClick={() => create('model')}><Icon size='sm'><SparklesIcon /></Icon>Model</MenuItem>
        <MenuItem onClick={() => create('fine-tune')}><Icon size='sm'><WandSparklesIcon /></Icon>Fine-tune</MenuItem>
        <MenuItem onClick={() => create('gpu')}><Icon size='sm'><CpuIcon /></Icon>GPU cluster</MenuItem>
      </MenuContent>
    </Menu>
  );
}

function ServiceItem({ row, selected, index, onSelect }: { row: ServiceRow, selected: boolean, index: number, onSelect(id: string): void }) {
  const { tick } = useLive();
  const values = row.load === 0 ? history(1, 0, 0, 0).map(() => 0) : history(row.seed, tick, row.load, 0.12);

  return (
    <li style={{ '--index': Math.min(index, 12) } as CSSProperties}>
      <button type='button' className='cloudConsoleServiceRow' aria-current={selected || undefined} onClick={() => onSelect(row.id)}>
        <Dot health={row.health} />
        <span className='cloudConsoleStack cloudConsoleShrink'>
          <Text textStyle='label-sm' className='cloudConsoleTruncate'>{row.name}</Text>
          <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleTruncate'>{row.detail}</Text>
          {row.outdated && <Text textStyle='caption' className='cloudConsoleUpdateHint'><span className='cloudConsoleUpdateDot' aria-hidden='true' />Update available</Text>}
        </span>
        <Text textStyle='body-sm' className='cloudConsoleServiceStatus cloudConsoleNoWrap'>{row.status}</Text>
        <Sparkline series={[values]} tick={tick} label={`${row.name} activity`} className='cloudConsoleServiceSpark' />
      </button>
    </li>
  );
}

function SkeletonItems({ count }: { count: number }) {
  return Array.from({ length: count }, (_, index) => (
    <li key={index} className='cloudConsoleServiceRow' aria-hidden='true'>
      <Skeleton className='cloudConsoleDotSkeleton' />
      <span className='cloudConsoleStack'>
        <Text textStyle='label-sm'><Skeleton>prod-workers</Skeleton></Text>
        <Text textStyle='caption'><Skeleton>eu-1 · 24 nodes</Skeleton></Text>
      </span>
    </li>
  ));
}

interface GroupProps {
  filter: ServiceType
  rows: ServiceRow[]
  loading: boolean
  selected?: string
  error?: { message: string, retry(): void }
  onSelect(id: string): void
}

function Group({ filter, rows, loading, selected, error, onSelect }: GroupProps) {
  const [page, setPage] = useState(1);
  const visible = pageOf(rows, page, PAGE_SIZE);

  return (
    <section className='cloudConsoleServiceGroup' aria-label={groupTitles[filter]}>
      {error && <ErrorState title={`${groupTitles[filter]} could not be loaded`} message={error.message} onRetry={error.retry} />}
      {!loading && error === undefined && rows.length === 0 && <Text textStyle='body-sm' className='cloudConsoleMuted'>Nothing here yet.</Text>}
      <ul className='cloudConsoleServiceList'>
        {loading && <SkeletonItems count={3} />}
        {visible.map((row, index) => <ServiceItem key={row.id} row={row} index={index} selected={row.id === selected} onSelect={onSelect} />)}
      </ul>
      {rows.length > PAGE_SIZE && <Pager label={`${groupTitles[filter]} pages`} page={page} pageSize={PAGE_SIZE} total={rows.length} onChangePage={setPage} />}
    </section>
  );
}

export function ServicesPage({ route }: { route: Route }) {
  const { layout, root, navigate, aiData, distributions } = useConsole();
  const { tick, provisions } = useLive();
  const fleet = useFleet();
  const dispatch = useConsoleDispatch();
  const filter = filterOf(route);
  const [query, setQuery] = useState(route.intent ?? '');
  const selected = route.serviceId;
  const [shown, setShown] = useState(selected);
  const drawer = useRef<HTMLDialogElement>(null);
  if (selected !== undefined && selected !== shown) setShown(selected);

  const clusters = fleet.status === 'ready' ? fleet.clusters : [];
  const distributionList = distributions.state.status === 'ready' ? distributions.state.data : [];
  const data = aiData.state.status === 'ready' ? aiData.state.data : null;
  const text = query.trim().toLowerCase();
  const matches = (row: ServiceRow) => text === '' || row.name.toLowerCase().includes(text) || row.detail.toLowerCase().includes(text);

  const everything: Record<ServiceType, ServiceRow[]> = {
    clusters: [...provisions.filter((provision) => !provision.done).map(provisionRow), ...clusters.map(clusterRow)].sort(byAttention),
    cdn: distributionList.map((item) => distributionRow(item, tick)).sort(byAttention),
    ai: data === null ? [] : aiRows(data, tick).sort(byAttention),
  };
  const all = [...everything.clusters, ...everything.cdn, ...everything.ai];
  const attention = all.filter((row) => row.health === 'critical' || row.health === 'warning').length;
  const loading = fleet.status === 'loading' || distributions.state.status === 'loading' || aiData.state.status === 'loading';
  const selectedRow = selected === undefined ? undefined : all.find((row) => row.id === selected);
  const shownRow = shown === undefined ? undefined : all.find((row) => row.id === shown);

  const updateDistribution = (next: Distribution) => distributions.update(distributionList.map((item) => (item.id === next.id ? next : item)));
  const updateAi = (next: AiData) => aiData.update(next);
  const select = (id: string) => navigate({ page: 'services', serviceId: id });
  const close = () => {
    root?.querySelector<HTMLElement>('.cloudConsoleServiceRow[aria-current]')?.focus();
    navigate({ page: 'services', filter });
  };

  useEffect(() => {
    if (root === null || layout === 'mobile' || selected === undefined) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      const layer = event.target instanceof Element ? event.target.closest('dialog, [popover]') : null;
      if (layer !== null && layer !== drawer.current) return;
      close();
    };
    root.addEventListener('keydown', closeOnEscape);
    return () => root.removeEventListener('keydown', closeOnEscape);
  });

  const sources = { clusters, distributions: distributionList, ai: data, onUpdateDistribution: updateDistribution, onUpdateAi: updateAi };

  let description = 'Loading your services…';
  if (!loading) description = attention === 0 ? `All ${plural(all.length, 'service')} are running normally` : `${plural(attention, 'service')} ${attention === 1 ? 'needs' : 'need'} attention`;
  if (!loading && all.length === 0) description = 'Nothing is running yet';

  if (layout === 'mobile' && selected !== undefined) {
    return (
      <div className='cloudConsolePage cloudConsoleInspectorScreen'>
        {selectedRow ? <Inspector row={selectedRow} sources={sources} /> : loading ? <Skeleton className='cloudConsolePanelSkeleton' /> : <EmptyState icon={<LayersIcon />} title='This service no longer exists' description='It was deleted or you followed an old link.' />}
      </div>
    );
  }

  const errors = {
    clusters: fleet.status === 'error' ? { message: fleet.message, retry: () => dispatch({ type: 'fleet-retry' }) } : undefined,
    cdn: distributions.state.status === 'error' ? { message: distributions.state.message, retry: distributions.retry } : undefined,
    ai: aiData.state.status === 'error' ? { message: aiData.state.message, retry: aiData.retry } : undefined,
  };
  const pending = { clusters: fleet.status === 'loading', cdn: distributions.state.status === 'loading', ai: aiData.state.status === 'loading' };

  return (
    <>
      <div className='cloudConsolePage' aria-busy={loading || undefined}>
        <div className='cloudConsolePageHeader'>
          <div className='cloudConsoleStack cloudConsoleShrink'>
            <Heading as='h1' textStyle='title' className='cloudConsoleLargeTitle'>Services</Heading>
            <Text textStyle='body-sm' className='cloudConsoleMuted'>{description}</Text>
          </div>
          <div className='cloudConsoleActions'><NewMenu /></div>
        </div>
        {filter === 'all' ? (
          <ServicesLanding rows={everything} clusters={clusters} distributions={distributionList} ai={data} pending={pending} errors={errors} />
        ) : (
          <>
            <div className='cloudConsoleToolbar'>
              <div className='cloudConsoleTypeNav'>
                <Button size='sm' variant='secondary' appearance='ghost' onClick={() => navigate({ page: 'services' })}>All</Button>
                <Segmented<ServiceType>
                  label='Type'
                  visibleLabel={false}
                  value={filter}
                  options={serviceTypes.map((value) => ({ value, label: typeLabels[value] }))}
                  onChange={(next) => navigate({ page: 'services', filter: next })}
                />
              </div>
              <TextField size='sm' className='cloudConsoleToolbarSearch'>
                <Icon size='sm' className='cloudConsoleFieldIcon'><SearchIcon /></Icon>
                <TextFieldInput type='search' aria-label='Search services' placeholder='Search' value={query} onChange={(event) => setQuery(event.target.value)} />
              </TextField>
            </div>
            {filter === 'ai' && errors.ai === undefined && <AiSummary data={data} />}
            <Group key={`${filter}-${text}`} filter={filter} rows={everything[filter].filter(matches)} loading={pending[filter]} selected={selected} error={errors[filter]} onSelect={select} />
            {!pending[filter] && text !== '' && everything[filter].filter(matches).length === 0 && <Text textStyle='body-sm' className='cloudConsoleMuted'>Nothing matches “{query}”.</Text>}
          </>
        )}
      </div>
      <Drawer modal={false} position='end-start' open={selected !== undefined} onChangeOpen={(open) => { if (!open) close(); }}>
        <DrawerContent ref={drawer} container={root} aria-label='Inspector' className='cloudConsoleLayer cloudConsoleInspectorDrawer'>
          {shownRow ? <Inspector key={shown} row={shownRow} sources={sources} onClose={close} /> : loading ? <Skeleton className='cloudConsolePanelSkeleton' /> : <EmptyState icon={<LayersIcon />} title='This service no longer exists' description='It was deleted or you followed an old link.' />}
        </DrawerContent>
      </Drawer>
    </>
  );
}
