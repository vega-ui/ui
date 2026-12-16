import { Heading, Text } from '@vega-ui/react';
import type { Cluster } from '../../data';
import { useConsole } from '../../lib/context';
import { useResource } from '../../lib/useResource';
import { ago } from '../../format';
import { Dot } from '../../parts/common';
import { clusterRow } from '../services/model';

const LIMIT = 5;

export function Attention({ clusters }: { clusters: Cluster[] }) {
  const { navigate } = useConsole();
  const incidents = useResource('incidents');
  const open = incidents.state.status === 'ready' ? incidents.state.data.filter((incident) => incident.status !== 'resolved') : [];
  const rows = clusters.map(clusterRow).filter((row) => row.health === 'critical' || row.health === 'warning');
  if (open.length === 0 && rows.length === 0) return null;

  return (
    <section className='cloudConsoleServiceGroup' aria-labelledby='cloud-console-attention'>
      <Heading id='cloud-console-attention' as='h2' textStyle='label' className='cloudConsoleGroupTitle'>Needs attention</Heading>
      <ul className='cloudConsoleServiceList'>
        {open.slice(0, LIMIT).map((incident) => (
          <li key={incident.id}>
            <button type='button' className='cloudConsoleServiceRow' onClick={() => navigate({ page: 'incident', incidentId: incident.id })}>
              <Dot health={incident.status === 'open' ? 'critical' : 'warning'} />
              <span className='cloudConsoleStack cloudConsoleShrink'>
                <Text textStyle='label-sm' className='cloudConsoleTruncate'>{incident.title}</Text>
                <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleTruncate'>{incident.clusterName} · started {ago(incident.startedAt)}</Text>
              </span>
              <Text textStyle='body-sm' className='cloudConsoleServiceStatus cloudConsoleNoWrap'>{incident.status === 'open' ? 'Waiting for someone' : 'Being handled'}</Text>
            </button>
          </li>
        ))}
        {rows.slice(0, LIMIT).map((row) => (
          <li key={row.id}>
            <button type='button' className='cloudConsoleServiceRow' onClick={() => navigate({ page: 'services', serviceId: row.id })}>
              <Dot health={row.health} />
              <span className='cloudConsoleStack cloudConsoleShrink'>
                <Text textStyle='label-sm' className='cloudConsoleTruncate'>{row.name}</Text>
                <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleTruncate'>{row.detail}</Text>
              </span>
              <Text textStyle='body-sm' className='cloudConsoleServiceStatus cloudConsoleNoWrap'>{row.status}</Text>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
