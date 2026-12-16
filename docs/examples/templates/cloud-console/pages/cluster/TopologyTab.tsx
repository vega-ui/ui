import { useId, useState, type CSSProperties, type FocusEvent, type PointerEvent } from 'react';
import {
  Grid,
  GridCell,
  GridRow,
  GridRowGroup,
  Heading,
  Icon,
  Skeleton,
  Text,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemLabel,
  TreeItemTrigger,
} from '@vega-ui/react';
import { ChevronRightIcon } from '@vega-ui/icons';
import { wave, type Cluster, type ClusterNode, type Health } from '../../data';
import { nodeHealthOf, useLive, usePulse, type NodeOverride } from '../../lib/store';
import { count, percent } from '../../format';
import { Dot, healthLabels } from '../../parts/common';

const TOOLTIP_LIMIT = 300;
const LIVE_LIMIT = 500;
const order: Health[] = ['healthy', 'warning', 'critical', 'draining', 'offline'];

interface Rack {
  id: string
  label: string
  zone: string
  nodes: ClusterNode[]
}

interface Zone {
  id: string
  racks: Rack[]
  nodes: ClusterNode[]
}

const groupNodes = (cluster: Cluster, nodes: ClusterNode[]): Zone[] => cluster.zones.map((zone) => {
  const inZone = nodes.filter((node) => node.zone === zone);
  const racks = new Map<string, ClusterNode[]>();
  for (const node of inZone) {
    const list = racks.get(node.rack);
    if (list === undefined) racks.set(node.rack, [node]);
    else list.push(node);
  }

  return {
    id: zone,
    nodes: inZone,
    racks: [...racks.entries()].map(([id, list]) => ({ id, label: id.slice(zone.length + 1), zone, nodes: list })),
  };
});

export const nodeLoad = (node: ClusterNode, health: Health, tick: number) => {
  if (health === 'offline') return 0;
  return wave(node.seed, tick, node.cpuBase, 0.12);
};

const worstOf = (nodes: ClusterNode[], overrides: Record<string, NodeOverride>) => {
  let worst: Health = 'healthy';
  for (const node of nodes) {
    const health = nodeHealthOf(node.health, overrides[node.id]);
    if (health === 'critical') return 'critical';
    if (health === 'warning' || (health !== 'healthy' && worst === 'healthy')) worst = health;
  }
  return worst;
};

const chevron = (
  <TreeItemTrigger>
    <Icon width='1em' height='1em'><ChevronRightIcon className='cloudConsoleDirectional' /></Icon>
  </TreeItemTrigger>
);

interface ScopeTreeProps {
  cluster: Cluster
  zones: Zone[]
  overrides: Record<string, NodeOverride>
  value: string
  onChange(value: string): void
}

function ScopeTree({ cluster, zones, overrides, value, onChange }: ScopeTreeProps) {
  return (
    <Tree
      aria-label='Topology scope'
      size='sm'
      defaultExpanded={['all']}
      value={value}
      onChangeValue={(next) => onChange(next ?? 'all')}
      className='cloudConsoleTree'
    >
      <TreeItem value='all' label={cluster.region}>
        <TreeItemLabel>
          {chevron}
          <span className='cloudConsoleTreeLabel'>{cluster.region}</span>
          <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>{count.format(cluster.nodeCount)}</Text>
        </TreeItemLabel>
        <TreeGroup>
          {zones.map((zone) => (
            <TreeItem key={zone.id} value={zone.id} label={zone.id}>
              <TreeItemLabel>
                {chevron}
                <Dot health={worstOf(zone.nodes, overrides)} />
                <span className='cloudConsoleTreeLabel'>{zone.id}</span>
                <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>{count.format(zone.nodes.length)}</Text>
              </TreeItemLabel>
              <TreeGroup>
                {zone.racks.map((rack) => (
                  <TreeItem key={rack.id} value={rack.id} label={rack.label}>
                    <TreeItemLabel>
                      <Dot health={worstOf(rack.nodes, overrides)} />
                      <span className='cloudConsoleTreeLabel'>Rack {rack.label}</span>
                      <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>{rack.nodes.length}</Text>
                    </TreeItemLabel>
                  </TreeItem>
                ))}
              </TreeGroup>
            </TreeItem>
          ))}
        </TreeGroup>
      </TreeItem>
    </Tree>
  );
}

interface TileProps {
  node: ClusterNode
  health: Health
  load: number
  cordoned: boolean
  col: number
  tooltip: boolean
}

function Tile({ node, health, load, cordoned, col, tooltip }: TileProps) {
  const label = `${node.id}, ${healthLabels[health]}, CPU ${percent.format(load)}${cordoned ? ', cordoned' : ''}`;
  const tile = (
    <GridCell col={col} value={node.id} asChild>
      <button
        type='button'
        aria-label={label}
        data-node={node.id}
        data-health={health}
        data-cordoned={cordoned || undefined}
        className='cloudConsoleTile'
        style={{ '--load': load } as CSSProperties}
      />
    </GridCell>
  );

  if (!tooltip) return tile;

  return (
    <Tooltip placement='top' delayOpen={250}>
      <TooltipTrigger asChild>{tile}</TooltipTrigger>
      <TooltipContent>
        <div className='cloudConsoleTileTip'>
          <Text textStyle='label-sm'>{node.id}</Text>
          <Text textStyle='caption' className='cloudConsoleNumeric'>{healthLabels[health]} · CPU {percent.format(load)} · {node.pods} pods</Text>
        </div>
      </TooltipContent>
    </Tooltip>
  );
}

interface MapProps {
  zones: Zone[]
  overrides: Record<string, NodeOverride>
  tick: number
  tooltips: boolean
  density: 'large' | 'medium' | 'small'
  selected: string | null
  onSelect(id: string | null): void
}

function TopologyMap({ zones, overrides, tick, tooltips, density, selected, onSelect }: MapProps) {
  return (
    <div className='cloudConsoleZones' data-density={density}>
      {zones.map((zone) => (
        <section key={zone.id} className='cloudConsoleZone' aria-labelledby={`${zone.id}-title`}>
          <div className='cloudConsoleSpread'>
            <Heading id={`${zone.id}-title`} as='h3' textStyle='label-sm'>{zone.id}</Heading>
            <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>{count.format(zone.nodes.length)} nodes · {zone.racks.length} racks</Text>
          </div>
          <Grid aria-labelledby={`${zone.id}-title`} selection='single' value={selected} onChangeValue={onSelect} className='cloudConsoleRackGrid'>
            <GridRowGroup>
              {zone.racks.map((rack, row) => (
                <GridRow key={rack.id} row={row} className='cloudConsoleRack'>
                  <div role='rowheader' className='cloudConsoleRackLabel'>
                    <Text textStyle='caption' className='cloudConsoleMuted'>{rack.label}</Text>
                  </div>
                  {rack.nodes.map((node, col) => {
                      const override = overrides[node.id];
                      const health = nodeHealthOf(node.health, override);
                      return (
                        <Tile
                          key={node.id}
                          node={node}
                          health={health}
                          load={nodeLoad(node, health, tick)}
                          cordoned={override?.cordoned === true}
                          col={col}
                          tooltip={tooltips}
                        />
                      );
                    })}
                </GridRow>
              ))}
            </GridRowGroup>
          </Grid>
        </section>
      ))}
    </div>
  );
}

type LiveMapProps = Omit<MapProps, 'tick' | 'overrides'>;

function LiveMap(props: LiveMapProps) {
  const { tick, pulse } = useLive();
  return <TopologyMap {...props} tick={tick} overrides={pulse.overrides} />;
}

function PulseMap(props: LiveMapProps) {
  const pulse = usePulse();
  return <TopologyMap {...props} tick={pulse.beat * 5} overrides={pulse.overrides} />;
}

function Inspector({ nodes, nodeId }: { nodes: ClusterNode[], nodeId: string | null }) {
  const { tick, pulse } = useLive();
  const node = nodeId === null ? undefined : nodes.find((item) => item.id === nodeId);

  if (node === undefined) {
    return <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleInspector'>Point at a node to see its live load. Select it for details and actions.</Text>;
  }

  const health = nodeHealthOf(node.health, pulse.overrides[node.id]);
  const load = nodeLoad(node, health, tick);
  const memory = health === 'offline' ? 0 : wave(node.seed + 1, tick, node.memoryBase, 0.05);

  return (
    <div className='cloudConsoleInspector cloudConsoleRow' aria-live='off'>
      <Dot health={health} />
      <Text textStyle='label-sm'>{node.id}</Text>
      <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric cloudConsoleTruncate'>
        {healthLabels[health]} · {node.rack} · CPU {percent.format(load)} · memory {percent.format(memory)} · {node.pods} pods
      </Text>
    </div>
  );
}

interface TopologyTabProps {
  cluster: Cluster
  nodes: ClusterNode[] | null
  selected: string | null
  onSelect(id: string | null): void
}

export function TopologyTab({ cluster, nodes, selected, onSelect }: TopologyTabProps) {
  const pulse = usePulse();
  const legendId = useId();
  const [scope, setScope] = useState('all');
  const [inspected, setInspected] = useState<string | null>(null);

  if (nodes === null) {
    return (
      <div className='cloudConsoleTopology' aria-busy='true'>
        <div className='cloudConsoleTopologySide'>
          {Array.from({ length: 5 }, (_, index) => <Text key={index} textStyle='body-sm'><Skeleton>eu-1a · 16 nodes</Skeleton></Text>)}
        </div>
        <div className='cloudConsoleTopologyMain'>
          <Skeleton className='cloudConsoleMapSkeleton' />
        </div>
      </div>
    );
  }

  const zones = groupNodes(cluster, nodes);
  const visible = zones
    .filter((zone) => scope === 'all' || zone.id === scope || zone.racks.some((rack) => rack.id === scope))
    .map((zone) => ({ ...zone, racks: zone.racks.filter((rack) => scope === 'all' || scope === zone.id || rack.id === scope) }));
  const counts = order.map((health) => ({ health, value: nodes.filter((node) => nodeHealthOf(node.health, pulse.overrides[node.id]) === health).length }));
  const Map = nodes.length > LIVE_LIMIT ? PulseMap : LiveMap;
  const density = nodes.length <= 120 ? 'large' : nodes.length <= 1_000 ? 'medium' : 'small';

  const inspect = (event: PointerEvent<HTMLDivElement> | FocusEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const id = target.dataset.node;
    if (id !== undefined) setInspected(id);
  };

  const select = (id: string | null) => {
    if (id !== null) onSelect(id);
  };

  return (
    <div className='cloudConsoleTopology'>
      <div className='cloudConsoleTopologySide'>
        <ScopeTree cluster={cluster} zones={zones} overrides={pulse.overrides} value={scope} onChange={setScope} />
      </div>
      <div className='cloudConsoleTopologyMain'>
        <div className='cloudConsoleTopologyBar'>
          <ul className='cloudConsoleLegend' aria-labelledby={legendId}>
            <li className='cloudConsoleVisuallyHidden' id={legendId}>Node health</li>
            {counts.map((item) => (
              <li key={item.health} className='cloudConsoleLegendItem' data-health={item.health}>
                <span className='cloudConsoleLegendTile' aria-hidden='true' />
                <Text textStyle='caption' className='cloudConsoleNumeric'>{healthLabels[item.health]} {count.format(item.value)}</Text>
              </li>
            ))}
          </ul>
          <Text textStyle='caption' className='cloudConsoleMuted'>Fill shows CPU load</Text>
        </div>
        <Inspector nodes={nodes} nodeId={inspected ?? selected} />
        <div onPointerOver={inspect} onFocus={inspect} className='cloudConsoleMapFrame'>
          <Map zones={visible} density={density} tooltips={nodes.length <= TOOLTIP_LIMIT} selected={selected} onSelect={select} />
        </div>
      </div>
    </div>
  );
}
