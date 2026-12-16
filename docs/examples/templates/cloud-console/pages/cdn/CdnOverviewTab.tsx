import { useId, type CSSProperties } from 'react';
import { Card, Table, TableBody, TableData, TableHead, TableHeading, TableRow, Text, Tooltip, TooltipContent, TooltipTrigger } from '@vega-ui/react';
import { pops, popLoad, priceClasses, topCountries, topPaths, trafficOf, type Distribution } from '../../cdn';
import { useLive } from '../../lib/store';
import { compactCount, count, decimal, percent } from '../../format';
import { history, Sparkline } from '../../parts/charts';
import { CardHeader } from '../../parts/common';
import { MapLand, position, project } from '../create/RegionMap';

const loadLevel = (load: number) => {
  if (load > 0.72) return 'critical';
  if (load > 0.55) return 'warning';
  return 'healthy';
};

function PopMap({ distribution, tick }: { distribution: Distribution, tick: number }) {
  const titleId = useId();
  const active = priceClasses.find((item) => item.id === distribution.config.priceClass)?.pops ?? pops.length;
  const visible = pops.slice(0, active);

  return (
    <Card size='sm' aria-labelledby={titleId} className='cloudConsoleCard cloudConsolePopCard'>
      <CardHeader id={titleId} title='Edge locations' description={`${active} locations · fill shows load`} />
      <div className='cloudConsoleMap'>
        <MapLand />
        {visible.map((pop, index) => {
          const load = distribution.enabled ? popLoad(pop, distribution, tick) : 0;
          const point = project(pop.longitude, pop.latitude);
          return (
            <Tooltip key={pop.code} placement='top' delayOpen={100}>
              <TooltipTrigger asChild>
                <span className='cloudConsolePop' data-health={distribution.enabled ? loadLevel(load) : 'offline'} style={{ ...position(point.x, point.y, index), '--load': load } as CSSProperties} />
              </TooltipTrigger>
              <TooltipContent>
                <div className='cloudConsoleTileTip'>
                  <Text textStyle='label-sm'>{pop.code.toUpperCase()} · {pop.area}</Text>
                  <Text textStyle='caption' className='cloudConsoleNumeric'>{percent.format(load)} load · {compactCount.format(Math.round(load * 1800))} req/s</Text>
                </div>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
      <ul className='cloudConsoleLegend' aria-label='Load levels'>
        <li className='cloudConsoleLegendItem' data-health='healthy'><span className='cloudConsoleLegendTile' aria-hidden='true' /><Text textStyle='caption'>Under 55%</Text></li>
        <li className='cloudConsoleLegendItem' data-health='warning'><span className='cloudConsoleLegendTile' aria-hidden='true' /><Text textStyle='caption'>55–72%</Text></li>
        <li className='cloudConsoleLegendItem' data-health='critical'><span className='cloudConsoleLegendTile' aria-hidden='true' /><Text textStyle='caption'>Above 72%</Text></li>
      </ul>
    </Card>
  );
}

export function CdnOverviewTab({ distribution }: { distribution: Distribution }) {
  const { tick } = useLive();
  const pathsId = useId();
  const countriesId = useId();
  const traffic = trafficOf(distribution, tick);
  const off = !distribution.enabled;
  const flat = history(1, 0, 0, 0).map(() => 0);
  const seed = distribution.seed;

  const tiles = [
    { label: 'Requests', value: `${compactCount.format(traffic.requests)}/s`, series: off ? flat : history(seed, tick, 0.5, 0.18), max: 1 },
    { label: 'Bandwidth', value: `${decimal.format(traffic.bandwidth)} Gb/s`, series: off ? flat : history(seed + 1, tick, 0.5, 0.2), max: 1 },
    { label: 'Cache hit ratio', value: off ? '—' : percent.format(traffic.hitRatio), series: off ? flat : history(seed + 2, tick, distribution.broken ? 0.42 : 0.9, 0.04), max: 1 },
    { label: '4xx', value: off ? '—' : `${decimal.format(traffic.clientErrors * 100)}%`, series: off ? flat : history(seed + 3, tick, 0.03, 0.02), max: 0.1 },
    { label: '5xx', value: off ? '—' : `${decimal.format(traffic.serverErrors * 100)}%`, series: off ? flat : history(seed + 4, tick, distribution.broken ? 0.18 : 0.004, 0.003), max: distribution.broken ? 0.4 : 0.02 },
  ];

  const paths = topPaths(distribution, tick);
  const regions = topCountries(distribution, tick);

  return (
    <div className='cloudConsoleCdnOverview'>
      <div className='cloudConsoleCdnTiles'>
        {tiles.map((tile, index) => (
          <Card key={tile.label} size='sm' className='cloudConsoleCard cloudConsoleCdnTile' data-tone={index === 4 && distribution.broken ? 'critical' : undefined}>
            <Text textStyle='caption' className='cloudConsoleMuted'>{tile.label}</Text>
            <Text textStyle='label-lg' className='cloudConsoleNumeric cloudConsoleLiveValue'>{tile.value}</Text>
            <Sparkline series={[tile.series]} tick={tick} max={tile.max} label={`${tile.label}, last minute`} className='cloudConsoleTileSpark' />
          </Card>
        ))}
      </div>
      <PopMap distribution={distribution} tick={tick} />
      <div className='cloudConsoleCdnLists'>
        <Card size='sm' aria-labelledby={pathsId} className='cloudConsoleCard'>
          <CardHeader id={pathsId} title='Top paths' description='Last minute' />
          <div className='cloudConsoleTableScroll cloudConsoleTableBare' role='region' aria-labelledby={pathsId} tabIndex={0}>
            <Table className='cloudConsoleTable cloudConsoleCompactTable'>
              <TableHead>
                <TableRow>
                  <TableHeading scope='col'>Path</TableHeading>
                  <TableHeading scope='col' className='cloudConsoleEnd'>Requests</TableHeading>
                  <TableHeading scope='col' className='cloudConsoleEnd'>Hit</TableHeading>
                </TableRow>
              </TableHead>
              <TableBody>
                {paths.slice(0, 7).map((item) => (
                  <TableRow key={item.path}>
                    <TableData><code className='cloudConsoleMono cloudConsoleTruncate'>{item.path}</code></TableData>
                    <TableData className='cloudConsoleEnd cloudConsoleNumeric'>{off ? '0' : count.format(item.requests)}</TableData>
                    <TableData className='cloudConsoleEnd cloudConsoleNumeric'>{off ? '—' : percent.format(item.hit)}</TableData>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
        <Card size='sm' aria-labelledby={countriesId} className='cloudConsoleCard'>
          <CardHeader id={countriesId} title='Top countries' description='Share of requests' />
          <ul className='cloudConsoleShareList'>
            {regions.map((item) => (
              <li key={item.name}>
                <Text textStyle='body-sm' className='cloudConsoleTruncate'>{item.name}</Text>
                <span className='cloudConsoleShareBar' aria-hidden='true'><span style={{ inlineSize: `${item.share * 100}%` }} /></span>
                <Text textStyle='caption' className='cloudConsoleNumeric cloudConsoleMuted'>{percent.format(off ? 0 : item.share)}</Text>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
