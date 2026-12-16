import { useId, type CSSProperties, type MouseEvent } from 'react';
import { Card, MeterStack, MeterStackSegment, Skeleton, Text, Tooltip, TooltipContent, TooltipTrigger } from '@vega-ui/react';
import { baseLocations, regions, type Cluster, type Health, type Region } from '../../data';
import { useConsole } from '../../lib/context';
import { healthCounts } from '../../lib/fleet';
import { useLive } from '../../lib/store';
import { count, plural } from '../../format';
import { CardHeader, Dot, healthLabels } from '../../parts/common';
import { MapLand, position, project } from '../create/RegionMap';

const segments: Health[] = ['healthy', 'warning', 'critical', 'offline'];

const severity: Health[] = ['critical', 'warning', 'draining', 'healthy', 'offline'];

const TIP_LIMIT = 6;

const worstOf = (clusters: Cluster[]) => severity.find((health) => clusters.some((cluster) => cluster.health === health)) ?? 'offline';

const latencyOf = (region: Region, tick: number) => Math.round(region.latency * (0.94 + Math.abs(Math.sin((tick + region.latency) / 6)) * 0.12));

interface RegionPinProps {
  region: Region
  clusters: Cluster[]
  latency: number
  index: number
}

function RegionPin({ region, clusters, latency, index }: RegionPinProps) {
  const { navigate } = useConsole();
  const place = baseLocations.find((location) => location.id === region.id);
  if (place === undefined) return null;
  const point = project(place.longitude, place.latitude);
  const worst = worstOf(clusters);

  return (
    <Tooltip placement='top' delayOpen={150}>
      <TooltipTrigger asChild>
        <button
          type='button'
          className='cloudConsoleRegionPin'
          data-health={worst}
          data-side={point.x > 75 ? 'left' : 'right'}
          style={position(point.x, point.y, index)}
          onClick={() => navigate({ page: 'services', filter: 'clusters', intent: region.id })}
        >
          <span className='cloudConsoleRegionPinDot' aria-hidden='true'>
            {region.zones.map((zone, zoneIndex) => (
              <span key={zone} className='cloudConsoleRegionZone' style={{ '--angle': `${(zoneIndex / region.zones.length) * 360}deg` } as CSSProperties} />
            ))}
          </span>
          <span className='cloudConsoleRegionPinLabel' aria-hidden='true'>
            <span className='cloudConsoleRegionPinFull'>{region.id} · {plural(clusters.length, 'cluster')}</span>
            <span className='cloudConsoleRegionPinShort'>{count.format(clusters.length)}</span>
          </span>
          <span className='cloudConsoleVisuallyHidden'>{region.id}, {plural(clusters.length, 'cluster')}, {healthLabels[worst].toLowerCase()}</span>
        </button>
      </TooltipTrigger>
      <TooltipContent>
        <div className='cloudConsoleRegionTip'>
          <Text textStyle='label-sm'>{region.id} · {region.label} · ~{latency} ms from you</Text>
          <ul className='cloudConsoleRegionTipList'>
            {clusters.slice(0, TIP_LIMIT).map((cluster) => (
              <li key={cluster.id}>
                <Dot health={cluster.health} />
                <Text textStyle='caption' className='cloudConsoleTruncate'>{cluster.name}</Text>
                <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNoWrap'>{healthLabels[cluster.health]} · {plural(cluster.nodeCount, 'node')}</Text>
              </li>
            ))}
          </ul>
          {clusters.length > TIP_LIMIT && <Text textStyle='caption' className='cloudConsoleMuted'>and {count.format(clusters.length - TIP_LIMIT)} more</Text>}
        </div>
      </TooltipContent>
    </Tooltip>
  );
}

function FleetMap({ clusters, tick }: { clusters: Cluster[] | null, tick: number }) {
  const { create } = useConsole();
  const used = regions.filter((region) => clusters !== null && clusters.some((cluster) => cluster.region === region.id));
  const open = baseLocations.filter((location) => location.availability !== 'unavailable' && !used.some((region) => region.id === location.id));

  const start = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    create('cluster');
  };

  if (clusters === null) return <Skeleton className='cloudConsoleRegionsMapSkeleton' />;

  return (
    <div className='cloudConsoleMap cloudConsoleRegionsMap'>
      <div aria-hidden='true'>
        <MapLand />
        {open.map((location, index) => {
          const point = project(location.longitude, location.latitude);
          return <span key={location.id} className='cloudConsoleRegionSpare' style={position(point.x, point.y, index)} />;
        })}
      </div>
      {used.map((region, index) => (
        <RegionPin key={region.id} region={region} clusters={clusters.filter((cluster) => cluster.region === region.id)} latency={latencyOf(region, tick)} index={index} />
      ))}
      {used.length === 0 && <a href='#/services/new/cluster' className='cloudConsoleRegionsStart' onClick={start}>Create your first cluster</a>}
    </div>
  );
}

export function RegionsCard({ clusters }: { clusters: Cluster[] | null }) {
  const titleId = useId();
  const { tick } = useLive();

  return (
    <Card size='sm' aria-labelledby={titleId} aria-busy={clusters === null || undefined} className='cloudConsoleCard cloudConsoleRegions'>
      <CardHeader id={titleId} title='Regions' description='Clusters by status and round-trip latency' />
      <FleetMap clusters={clusters} tick={tick} />
      <ul className='cloudConsoleRegionList'>
        {regions.map((region) => {
          const inRegion = clusters === null ? [] : clusters.filter((cluster) => cluster.region === region.id);
          const counts = healthCounts(inRegion);
          const nodes = inRegion.reduce((sum, cluster) => sum + cluster.nodeCount, 0);
          const latency = latencyOf(region, tick);

          return (
            <li key={region.id} className='cloudConsoleRegion'>
              <div className='cloudConsoleSpread'>
                <span className='cloudConsoleRow cloudConsoleShrink'>
                  <Text textStyle='label-sm'>{region.id}</Text>
                  <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleTruncate'>{region.label}</Text>
                </span>
                <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric cloudConsoleNoWrap'>
                  {clusters === null ? <Skeleton>00 clusters · 000 ms</Skeleton> : `${count.format(inRegion.length)} clusters · ${count.format(nodes)} nodes · ${latency} ms`}
                </Text>
              </div>
              <MeterStack size='sm' max={Math.max(1, inRegion.length)} aria-label={`${region.id} clusters by status`}>
                {segments.map((health) => (
                  <MeterStackSegment
                    key={health}
                    value={counts[health]}
                    aria-label={healthLabels[health]}
                    aria-valuetext={`${counts[health]} ${healthLabels[health].toLowerCase()}`}
                    style={{ '--meter-stack-segment-color': `var(--health-${health})` } as CSSProperties}
                  />
                ))}
              </MeterStack>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
