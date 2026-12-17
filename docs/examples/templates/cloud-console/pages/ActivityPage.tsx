import { useState, type ReactNode } from 'react';
import { Badge, Button, Heading, Icon, Skeleton, Text, TextField, TextFieldInput } from '@vega-ui/react';
import { BellRingIcon, CircleAlertIcon, FlameIcon, SearchIcon, ShieldCheckIcon, UserRoundIcon } from '@vega-ui/icons';
import { personName, type Incident } from '../data';
import { useConsole } from '../lib/context';
import { useResource } from '../lib/useResource';
import { ago, shortTime } from '../format';
import { EmptyState, ErrorState, severityVariant } from '../parts/common';
import { Segmented } from '../parts/controls';
import { Pager, pageOf } from '../parts/Pager';

type FeedKind = 'all' | 'incidents' | 'alerts' | 'audit';

type Moment = 'now' | 'today' | 'earlier';

interface FeedItem {
  id: string
  kind: Exclude<FeedKind, 'all'>
  at: number
  active: boolean
  title: string
  detail: string
  icon: ReactNode
  tone?: 'critical' | 'warning'
  badge?: ReactNode
  incidentId?: string
}

const PAGE_SIZE = 40;

const HOUR = 3_600_000;

const now = () => Date.now();

const kindLabels: Record<FeedKind, string> = { all: 'All', incidents: 'Incidents', alerts: 'Alerts', audit: 'Changes' };

const momentLabels: Record<Moment, string> = { now: 'Now', today: 'Today', earlier: 'Earlier' };

const incidentWords = { open: 'Waiting for someone', acknowledged: 'Being handled', resolved: 'Resolved' };

const momentOf = (item: FeedItem, now: number): Moment => {
  if (item.active || now - item.at < HOUR) return 'now';
  if (new Date(item.at).toDateString() === new Date(now).toDateString()) return 'today';
  return 'earlier';
};

function HeroIncident({ incident, onUpdate }: { incident: Incident, onUpdate(incidents: Incident[]): void }) {
  const { api, navigate, notify } = useConsole();
  const [pending, setPending] = useState(false);

  const take = async () => {
    setPending(true);
    try {
      let incidents = await api.acknowledge(incident.id);
      const current = incidents.find((item) => item.id === incident.id);
      if (current && current.assigneeId !== api.you.id) incidents = await api.assign(incident.id, api.you.id);
      onUpdate(incidents);
      notify({ tone: 'success', title: 'It’s yours', description: `${incident.title}. Responders see you are on it.` });
      navigate({ page: 'incident', incidentId: incident.id });
    } catch (error) {
      setPending(false);
      notify({ tone: 'error', title: 'Not acknowledged', description: error instanceof Error ? error.message : undefined, action: { label: 'Retry', onAction: take } });
    }
  };

  return (
    <section className='cloudConsoleHeroIncident' aria-labelledby={`${incident.id}-hero`} data-severity={incident.severity}>
      <span className='cloudConsoleMarker' data-health='critical' aria-hidden='true'><Icon size='2xs'><FlameIcon /></Icon></span>
      <div className='cloudConsoleStack cloudConsoleShrink'>
        <Text textStyle='caption' className='cloudConsoleHeroEyebrow'>Needs someone now · started {ago(incident.startedAt)}</Text>
        <Heading id={`${incident.id}-hero`} as='h2' textStyle='title' className='cloudConsoleBreak'>{incident.title}</Heading>
        <Text textStyle='body-sm' className='cloudConsoleMuted'>{incident.clusterName} · affects {incident.services.join(', ')}</Text>
      </div>
      <div className='cloudConsoleActions'>
        <Button size='sm' variant='secondary' appearance='transparent' onClick={() => navigate({ page: 'incident', incidentId: incident.id })}>Details</Button>
        <Button size='sm' variant='primary' appearance='ghost' disabled={pending} onClick={take}>
          <Icon size='sm'><UserRoundIcon /></Icon>
          {pending ? 'Taking…' : 'Take it'}
        </Button>
      </div>
    </section>
  );
}

function FeedRow({ item }: { item: FeedItem }) {
  const { navigate } = useConsole();
  const content = (
    <>
      <span className='cloudConsoleMarker' data-health={item.tone} aria-hidden='true'><Icon size='2xs'>{item.icon}</Icon></span>
      <span className='cloudConsoleStack cloudConsoleShrink'>
        <Text textStyle='label-sm' className='cloudConsoleClamp'>{item.title}</Text>
        <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleTruncate'>{item.detail}</Text>
      </span>
      {item.badge}
      <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNoWrap cloudConsoleNumeric'>{now() - item.at < 86_400_000 ? shortTime.format(item.at) : ago(item.at)}</Text>
    </>
  );

  if (item.incidentId) {
    const incidentId = item.incidentId;
    return <li><button type='button' className='cloudConsoleFeedRow' onClick={() => navigate({ page: 'incident', incidentId })}>{content}</button></li>;
  }
  return <li className='cloudConsoleFeedRow'>{content}</li>;
}

export function ActivityPage() {
  const incidents = useResource('incidents');
  const alerts = useResource('alerts');
  const access = useResource('access');
  const [kind, setKind] = useState<FeedKind>('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const incidentList = incidents.state.status === 'ready' ? incidents.state.data : [];
  const firings = alerts.state.status === 'ready' ? alerts.state.data.firings : [];
  const audit = access.state.status === 'ready' ? access.state.data.audit : [];
  const loading = incidents.state.status === 'loading';
  const open = incidentList
    .filter((incident) => incident.status === 'open')
    .sort((left, right) => left.severity.localeCompare(right.severity) || right.startedAt - left.startedAt);
  const hero = open[0];

  const items: FeedItem[] = [
    ...incidentList.filter((incident) => incident.id !== hero?.id).map((incident): FeedItem => ({
      id: incident.id,
      kind: 'incidents',
      at: incident.status === 'resolved' && incident.resolvedAt !== null ? incident.resolvedAt : incident.startedAt,
      active: incident.status !== 'resolved',
      title: incident.title,
      detail: `${incidentWords[incident.status]} · ${incident.clusterName}${incident.assigneeId ? ` · ${personName(incident.assigneeId)}` : ''}`,
      icon: <FlameIcon />,
      tone: incident.status === 'open' ? 'critical' : incident.status === 'acknowledged' ? 'warning' : undefined,
      badge: incident.status === 'resolved' ? undefined : <Badge variant={severityVariant[incident.severity]}>{incident.severity.toUpperCase()}</Badge>,
      incidentId: incident.id,
    })),
    ...firings.map((firing): FeedItem => ({
      id: firing.id,
      kind: 'alerts',
      at: firing.at,
      active: !firing.resolved,
      title: `${firing.ruleName}${firing.resolved ? ' recovered' : ''}`,
      detail: `${firing.clusterName} · ${firing.value}`,
      icon: <BellRingIcon />,
      tone: firing.resolved ? undefined : 'warning',
    })),
    ...audit.map((entry): FeedItem => ({
      id: entry.id,
      kind: 'audit',
      at: entry.at,
      active: false,
      title: `${entry.actor} · ${entry.action.replaceAll('.', ' ')}`,
      detail: `${entry.target} · ${entry.ip}${entry.outcome === 'denied' ? ' · denied' : ''}`,
      icon: entry.outcome === 'denied' ? <CircleAlertIcon /> : <ShieldCheckIcon />,
      tone: entry.outcome === 'denied' ? 'critical' : undefined,
    })),
  ];

  const text = query.trim().toLowerCase();
  const filtered = items
    .filter((item) => kind === 'all' || item.kind === kind)
    .filter((item) => text === '' || item.title.toLowerCase().includes(text) || item.detail.toLowerCase().includes(text))
    .sort((left, right) => Number(right.active) - Number(left.active) || right.at - left.at);
  const current = Math.min(page, Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)));
  const visible = pageOf(filtered, current, PAGE_SIZE);
  const time = now();
  const moments = (['now', 'today', 'earlier'] as Moment[])
    .map((moment) => ({ moment, items: visible.filter((item) => momentOf(item, time) === moment) }))
    .filter((group) => group.items.length > 0);

  let description = 'Loading activity…';
  if (!loading) description = open.length === 0 ? 'Nothing needs you right now' : `${open.length} ${open.length === 1 ? 'incident is' : 'incidents are'} waiting for someone`;

  return (
    <div className='cloudConsolePage' aria-busy={loading || undefined}>
      <div className='cloudConsolePageHeader'>
        <div className='cloudConsoleStack cloudConsoleShrink'>
          <Heading as='h1' textStyle='title' className='cloudConsoleLargeTitle'>Activity</Heading>
          <Text textStyle='body-sm' className='cloudConsoleMuted'>{description}</Text>
        </div>
      </div>
      {incidents.state.status === 'error' && <ErrorState title='Incidents could not be loaded' message={incidents.state.message} onRetry={incidents.retry} />}
      {hero && kind !== 'audit' && kind !== 'alerts' && <HeroIncident incident={hero} onUpdate={incidents.update} />}
      <div className='cloudConsoleToolbar'>
        <Segmented<FeedKind>
          label='Show'
          visibleLabel={false}
          value={kind}
          options={(Object.keys(kindLabels) as FeedKind[]).map((value) => ({ value, label: kindLabels[value] }))}
          onChange={(next) => { setKind(next); setPage(1); }}
        />
        <TextField size='sm' className='cloudConsoleToolbarSearch'>
          <Icon size='sm' className='cloudConsoleFieldIcon'><SearchIcon /></Icon>
          <TextFieldInput type='search' aria-label='Search activity' placeholder='Search' value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
        </TextField>
      </div>
      {loading && (
        <ul className='cloudConsoleFeed' aria-hidden='true'>
          {Array.from({ length: 6 }, (_, index) => (
            <li key={index} className='cloudConsoleFeedRow'>
              <Skeleton className='cloudConsoleMarker' />
              <span className='cloudConsoleStack'>
                <Text textStyle='label-sm'><Skeleton>Primary database replica lagging</Skeleton></Text>
                <Text textStyle='caption'><Skeleton>prod-data · 12 min ago</Skeleton></Text>
              </span>
            </li>
          ))}
        </ul>
      )}
      {!loading && filtered.length === 0 && (
        <EmptyState
          icon={<ShieldCheckIcon />}
          title={items.length === 0 ? 'Quiet so far' : 'Nothing matches'}
          description={items.length === 0 ? 'Incidents, alerts and changes to your account show up here as they happen.' : 'Try another type or search.'}
        />
      )}
      {moments.map((group) => (
        <section key={group.moment} className='cloudConsoleServiceGroup' aria-label={momentLabels[group.moment]}>
          <Heading as='h2' textStyle='label' className='cloudConsoleGroupTitle'>{momentLabels[group.moment]}</Heading>
          <ul className='cloudConsoleFeed'>
            {group.items.map((item) => <FeedRow key={item.id} item={item} />)}
          </ul>
        </section>
      ))}
      {filtered.length > PAGE_SIZE && <Pager label='Activity pages' page={current} pageSize={PAGE_SIZE} total={filtered.length} onChangePage={setPage} />}
    </div>
  );
}
