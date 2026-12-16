import { useState } from 'react';
import { Button, Card, Heading, Icon, Text } from '@vega-ui/react';
import { GlobeIcon, LayersIcon, PlusIcon, ServerIcon } from '@vega-ui/icons';
import { useConsole } from '../lib/context';
import { fleetProfile, inScope } from '../lib/fleet';
import { useScope } from '../lib/scope';
import { useConsoleDispatch, useFleet, useLive } from '../lib/store';
import { useResource } from '../lib/useResource';
import { plural } from '../format';
import { ErrorState } from '../parts/common';
import { Attention } from './overview/Attention';
import { EventsCard } from './overview/EventsCard';
import { LiveBanner } from './overview/LiveBanner';
import { MetricCards } from './overview/MetricCards';
import { RegionsCard } from './overview/RegionsCard';

const onboardingSteps = [
  { icon: <GlobeIcon />, title: 'Pick a region', text: 'Choose where it runs and how many zones it spans.' },
  { icon: <LayersIcon />, title: 'Size node pools', text: 'Mix machine sizes and see the monthly cost as you go.' },
  { icon: <ServerIcon />, title: 'Watch it come up', text: 'Provisioning streams every step. It takes a few minutes.' },
];

function Onboarding() {
  const { navigate, create } = useConsole();

  return (
    <Card size='md' className='cloudConsoleCard cloudConsoleOnboarding'>
      <div className='cloudConsoleStack'>
        <Heading as='h2' textStyle='title'>Create your first cluster</Heading>
        <Text textStyle='body-sm' className='cloudConsoleMuted'>Your fleet is empty. Once a cluster is running, live health, metrics and events appear on this page.</Text>
      </div>
      <ol className='cloudConsoleOnboardingSteps'>
        {onboardingSteps.map((step, index) => (
          <li key={step.title} className='cloudConsoleOnboardingStep'>
            <span className='cloudConsoleEmptyIcon' aria-hidden='true'><Icon size='sm'>{step.icon}</Icon></span>
            <Text textStyle='label-sm'>{index + 1}. {step.title}</Text>
            <Text textStyle='caption' className='cloudConsoleMuted'>{step.text}</Text>
          </li>
        ))}
      </ol>
      <div className='cloudConsoleActions'>
        <Button variant='primary' appearance='ghost' size='sm' onClick={() => create('cluster')}>
          <Icon size='sm'><PlusIcon /></Icon>
          Create cluster
        </Button>
        <Button size='sm' variant='secondary' appearance='ghost' onClick={() => navigate({ page: 'settings', tab: 'team', intent: 'invite' })}>Invite your team</Button>
      </div>
    </Card>
  );
}

export function OverviewPage() {
  const { create, aiData } = useConsole();
  const { scope } = useScope();
  const fleet = useFleet();
  const incidents = useResource('incidents');
  const dispatch = useConsoleDispatch();
  const { tick } = useLive();
  const [origin] = useState(() => Date.now() - (72 + tick) * 1000);
  const clusters = fleet.status === 'ready' ? inScope(fleet.clusters, scope) : null;
  const empty = fleet.status === 'ready' && fleet.clusters.length === 0;
  const attention = clusters === null ? 0 : clusters.filter((cluster) => cluster.health === 'critical' || cluster.health === 'warning').length;
  const waiting = incidents.state.status === 'ready' ? incidents.state.data.filter((incident) => incident.status === 'open').length : 0;
  const ai = aiData.state.status === 'ready' ? aiData.state.data : null;
  const models = ai === null ? 0 : ai.endpoints.filter((endpoint) => endpoint.status === 'live' || endpoint.status === 'scaling').length;

  let headline = 'Checking your services…';
  if (clusters !== null) headline = attention === 0 && waiting === 0 ? 'Everything is running normally' : waiting > 0 ? `${plural(waiting, 'incident')} ${waiting === 1 ? 'needs' : 'need'} someone` : `${plural(attention, 'cluster')} ${attention === 1 ? 'needs' : 'need'} attention`;
  if (empty) headline = 'Nothing is running yet';
  if (fleet.status === 'error') headline = 'Your services are unavailable right now';

  let description = '';
  if (clusters !== null && !empty) description = `${plural(clusters.length, 'cluster')}${models > 0 ? ` · ${plural(models, 'model')} serving` : ''} · updated every second`;

  return (
    <div className='cloudConsolePage' aria-busy={fleet.status === 'loading' || undefined}>
      <div className='cloudConsolePageHeader'>
        <div className='cloudConsoleStack cloudConsoleShrink'>
          <Text textStyle='body-sm' className='cloudConsoleMuted'>Overview</Text>
          <Heading as='h1' textStyle='title' className='cloudConsoleLargeTitle' aria-live='polite'>{headline}</Heading>
          {description && <Text textStyle='body-sm' className='cloudConsoleMuted cloudConsoleNumeric'>{description}</Text>}
        </div>
        {!empty && (
          <div className='cloudConsoleActions'>
            <Button variant='primary' appearance='ghost' size='sm' onClick={() => create('cluster')}>
              <Icon size='sm'><PlusIcon /></Icon>
              Create cluster
            </Button>
          </div>
        )}
      </div>
      <LiveBanner />
      {fleet.status === 'error' && <ErrorState title='The fleet could not be loaded' message={fleet.message} onRetry={() => dispatch({ type: 'fleet-retry' })} />}
      {empty && <Onboarding />}
      {empty && <RegionsCard clusters={[]} />}
      {fleet.status !== 'error' && !empty && (
        <div className='cloudConsoleOverview'>
          {clusters !== null && <Attention clusters={clusters} />}
          <MetricCards profile={clusters === null ? null : fleetProfile(clusters, scope)} />
          <RegionsCard clusters={clusters} />
          <EventsCard clusters={clusters} origin={origin} />
        </div>
      )}
    </div>
  );
}
