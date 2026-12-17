import { useRef, useState, type CSSProperties, type KeyboardEvent, type UIEvent } from 'react';
import {
  Grid,
  GridCell,
  GridRow,
  GridRowGroup,
  GridRowHeader,
  Icon,
  SelectOption,
  Skeleton,
  Text,
  TextField,
  TextFieldInput,
  type GridIntent,
} from '@vega-ui/react';
import { SearchIcon } from '@vega-ui/icons';
import { wave, type ClusterNode, type Health } from '../../data';
import { nodeHealthOf, useLive } from '../../lib/store';
import { count, plural } from '../../format';
import { UsageMeter } from '../../parts/charts';
import { Status, healthLabels } from '../../parts/common';
import { SelectField } from '../../parts/fields';
import { nodeLoad } from './TopologyTab';

const COLS = 8;
const ROW_HEIGHT = 40;
const OVERSCAN = 6;
const PAGE_ROWS = 12;

const columns = ['Node', 'Zone', 'Status', 'CPU', 'Memory', 'Pods', 'Internal IP', 'Uptime'];

const toKey = (row: number, col: number) => row * COLS + col;
const rowOf = (key: number) => Math.floor(key / COLS);
const colOf = (key: number) => key % COLS;

type Filter = 'all' | Health;

interface NodesTabProps {
  nodes: ClusterNode[] | null
  selected: string | null
  onSelect(id: string): void
}

export function NodesTab({ nodes, selected, onSelect }: NodesTabProps) {
  const { tick, pulse, connection } = useLive();
  const headRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [view, setView] = useState(600);
  const [active, setActive] = useState(0);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  if (nodes === null) {
    return (
      <div className='cloudConsoleNodes' aria-busy='true'>
        <div className='cloudConsoleToolbar'>
          <Skeleton className='cloudConsoleFieldSkeleton' />
        </div>
        <div className='cloudConsoleGridFrame'>
          {Array.from({ length: 10 }, (_, index) => (
            <div key={index} className='cloudConsoleNodeRow cloudConsoleNodeSkeletonRow'>
              <Text textStyle='body-sm'><Skeleton>node-a12</Skeleton></Text>
              <Text textStyle='body-sm'><Skeleton>eu-1a</Skeleton></Text>
              <Text textStyle='body-sm'><Skeleton>Healthy</Skeleton></Text>
              <Skeleton className='cloudConsoleMeterSkeleton' />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const text = query.trim().toLowerCase();
  const rows = nodes.filter((node) => {
    const health = nodeHealthOf(node.health, pulse.overrides[node.id]);
    if (filter !== 'all' && health !== filter) return false;
    return text === '' || node.id.includes(text) || node.ip.includes(text) || node.zone.includes(text);
  });
  const lastRow = rows.length - 1;
  const first = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
  const last = Math.min(lastRow, Math.ceil((scrollTop + view) / ROW_HEIGHT) + OVERSCAN);
  const activeRow = Math.min(rowOf(active), Math.max(0, lastRow));
  const visible: number[] = [];
  if (activeRow < first && lastRow >= 0) visible.push(activeRow);
  for (let row = first; row <= last; row += 1) visible.push(row);
  if (activeRow > last && activeRow <= lastRow) visible.push(activeRow);

  const getNextKey = (intent: GridIntent, from: number, next: number | undefined) => {
    const row = rowOf(from);
    const col = colOf(from);
    if (intent === 'up') return row > 0 ? toKey(row - 1, col) : undefined;
    if (intent === 'down') return row < lastRow ? toKey(row + 1, col) : undefined;
    if (intent === 'pageUp') return toKey(Math.max(0, row - PAGE_ROWS), col);
    if (intent === 'pageDown') return toKey(Math.min(lastRow, row + PAGE_ROWS), col);
    if (intent === 'gridStart') return toKey(0, 0);
    if (intent === 'gridEnd') return toKey(lastRow, COLS - 1);
    return next;
  };

  const onScroll = (event: UIEvent<HTMLDivElement>) => {
    const grid = event.currentTarget;
    setScrollTop(grid.scrollTop);
    setView(grid.clientHeight);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter') return;
    const node = rows[rowOf(active)];
    if (node === undefined) return;
    event.preventDefault();
    onSelect(node.id);
  };

  const changeActive = (key: number) => {
    setActive(key);
  };

  return (
    <div className='cloudConsoleNodes'>
      <div className='cloudConsoleToolbar'>
        <TextField size='sm' className='cloudConsoleToolbarSearch'>
          <Icon size='sm' className='cloudConsoleFieldIcon'><SearchIcon /></Icon>
          <TextFieldInput type='search' aria-label='Search nodes' placeholder='Search by node, zone or IP' value={query} onChange={(event) => setQuery(event.target.value)} />
        </TextField>
        <SelectField<Filter> label='Node status' value={filter} onChangeValue={(next) => setFilter(next ?? 'all')} display={filter === 'all' ? 'All statuses' : healthLabels[filter]} className='cloudConsoleFilterSelect'>
          <SelectOption value='all'>All statuses</SelectOption>
          {(Object.keys(healthLabels) as Health[]).map((health) => <SelectOption key={health} value={health}>{healthLabels[health]}</SelectOption>)}
        </SelectField>
      </div>
      <div className='cloudConsoleGridFrame' data-stale={connection !== 'live' || undefined}>
        <Grid
          aria-label='Nodes'
          aria-rowcount={rows.length + 1}
          aria-colcount={COLS}
          active={active}
          onChangeActive={changeActive}
          getNextKey={getNextKey}
          compare={(left: number, right: number) => left - right}
          className='cloudConsoleNodeGrid'
          style={{ '--row-height': `${ROW_HEIGHT}px` } as CSSProperties}
          onScroll={onScroll}
          onKeyDown={onKeyDown}
        >
          <GridRowGroup ref={headRef} className='cloudConsoleNodeHead'>
            <GridRow row={-1} aria-rowindex={1} className='cloudConsoleNodeRow'>
              {columns.map((column, col) => <div key={column} role='columnheader' aria-colindex={col + 1}>{column}</div>)}
            </GridRow>
          </GridRowGroup>
          <GridRowGroup className='cloudConsoleNodeBody' style={{ blockSize: rows.length * ROW_HEIGHT }}>
            {visible.map((row) => {
              const node = rows[row];
              const health = nodeHealthOf(node.health, pulse.overrides[node.id]);
              const offline = health === 'offline';
              const memory = offline ? 0 : wave(node.seed + 1, tick, node.memoryBase, 0.05);

              return (
                <GridRow
                  key={node.id}
                  row={row}
                  aria-rowindex={row + 2}
                  aria-selected={node.id === selected || undefined}
                  className='cloudConsoleNodeRow'
                  style={{ transform: `translateY(${row * ROW_HEIGHT}px)` }}
                  onClick={() => onSelect(node.id)}
                >
                  <GridRowHeader col={0} value={toKey(row, 0)} className='cloudConsoleMono'>{node.id}</GridRowHeader>
                  <GridCell col={1} value={toKey(row, 1)} className='cloudConsoleMuted'>{node.zone}</GridCell>
                  <GridCell col={2} value={toKey(row, 2)}><Status health={health} /></GridCell>
                  <GridCell col={3} value={toKey(row, 3)} className='cloudConsoleLiveValue'><UsageMeter value={nodeLoad(node, health, tick)} label={`${node.id} CPU`} /></GridCell>
                  <GridCell col={4} value={toKey(row, 4)} className='cloudConsoleLiveValue'><UsageMeter value={memory} label={`${node.id} memory`} /></GridCell>
                  <GridCell col={5} value={toKey(row, 5)} className='cloudConsoleEnd'>{offline ? '—' : node.pods}</GridCell>
                  <GridCell col={6} value={toKey(row, 6)} className='cloudConsoleMono cloudConsoleMuted'>{node.ip}</GridCell>
                  <GridCell col={7} value={toKey(row, 7)} className='cloudConsoleMuted'>{offline ? '—' : plural(node.uptimeDays, 'day')}</GridCell>
                </GridRow>
              );
            })}
          </GridRowGroup>
        </Grid>
        {rows.length === 0 && <Text textStyle='body-sm' className='cloudConsoleMuted cloudConsoleGridEmpty'>No nodes match these filters.</Text>}
        <div className='cloudConsoleStatusBar'>
          <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>
            {rows.length === 0 ? 'No rows' : `Row ${count.format(activeRow + 1)} of ${count.format(rows.length)}`}
          </Text>
          <Text textStyle='caption' className='cloudConsoleMuted'>Enter opens the node</Text>
        </div>
      </div>
    </div>
  );
}
