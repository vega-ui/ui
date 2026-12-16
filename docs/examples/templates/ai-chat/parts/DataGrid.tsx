import { useRef, useState, type CSSProperties, type UIEvent } from 'react';
import { Button, Grid, GridCell, GridColumnHeader, GridRow, GridRowGroup, GridRowHeader, Icon, Text, type GridIntent } from '@vega-ui/react';
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon, TableIcon } from '@vega-ui/icons';
import { formatCount, type TableCell, type TableData } from '../data';

const rowHeight = 36;
const viewRows = 24;
const overscan = 8;
const pageRows = 12;

type Direction = 'ascending' | 'descending';

interface Sort {
  column: number
  direction: Direction
}

const collator = new Intl.Collator('en-US', { numeric: true, sensitivity: 'base' });

const decimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

export const formatCell = (cell: TableCell) => (typeof cell === 'number' ? decimal.format(cell) : cell);

const sortIcon = (sort: Sort | null, column: number) => {
  if (sort?.column !== column) return <ArrowUpDownIcon />;
  if (sort.direction === 'ascending') return <ArrowUpIcon />;

  return <ArrowDownIcon />;
};

const sortedOrder = (table: TableData, sort: Sort) => {
  const numeric = table.columns[sort.column]?.numeric ?? false;
  const order = table.rows.map((_, index) => index);
  order.sort((first, second) => {
    const left = table.rows[first][sort.column] ?? '';
    const right = table.rows[second][sort.column] ?? '';
    const result = numeric ? Number(left) - Number(right) : collator.compare(String(left), String(right));

    return sort.direction === 'ascending' ? result : -result;
  });

  return order;
};

interface DataGridProps {
  table: TableData
  label: string
}

export function DataGrid({ table, label }: DataGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(0);
  const [sort, setSort] = useState<Sort | null>(null);
  const [order, setOrder] = useState<number[] | null>(null);
  const columnCount = table.columns.length + 1;
  const total = table.rows.length;
  const lastRow = total - 1;
  const toKey = (row: number, col: number) => row * columnCount + col;
  const headerKey = (col: number) => -(col + 1);
  const rowOf = (key: number) => Math.floor(key / columnCount);
  const colOf = (key: number) => key % columnCount;
  const [active, setActive] = useState(headerKey(1));

  if (table.columns.length === 0) {
    return (
      <div className='aiChatPreviewEmpty'>
        <span className='aiChatEmptyIcon' aria-hidden='true'><Icon><TableIcon /></Icon></span>
        <Text textStyle='label'>Nothing to show</Text>
        <Text textStyle='body-sm' className='aiChatMuted'>This file has no header or data. Check it and attach it again.</Text>
      </div>
    );
  }

  const sortBy = (column: number) => {
    const direction: Direction = sort?.column === column && sort.direction === 'ascending' ? 'descending' : 'ascending';
    const next = { column, direction };
    setSort(next);
    setOrder(sortedOrder(table, next));
  };

  const getNextKey = (intent: GridIntent, from: number, next: number | undefined) => {
    if (from < 0) {
      const col = -from - 1;
      if (intent === 'down' || intent === 'pageDown') return total > 0 ? toKey(0, col) : undefined;
      if (intent === 'up' || intent === 'pageUp') return undefined;

      return next;
    }

    const row = rowOf(from);
    const col = colOf(from);
    if (intent === 'up') {
      if (row > 0) return toKey(row - 1, col);

      return col > 0 ? headerKey(col) : undefined;
    }
    if (intent === 'down') return row < lastRow ? toKey(row + 1, col) : undefined;
    if (intent === 'pageUp') return toKey(Math.max(0, row - pageRows), col);
    if (intent === 'pageDown') return toKey(Math.min(lastRow, row + pageRows), col);
    if (intent === 'gridStart') return toKey(0, 0);
    if (intent === 'gridEnd') return toKey(lastRow, columnCount - 1);

    return next;
  };

  const changeActive = (key: number) => {
    setActive(key);
    const grid = gridRef.current;
    if (!grid || key < 0) return;

    const head = headRef.current?.offsetHeight ?? 0;
    const view = grid.clientHeight - head;
    const rowTop = rowOf(key) * rowHeight;
    if (rowTop < grid.scrollTop) grid.scrollTop = rowTop;
    if (rowTop + rowHeight > grid.scrollTop + view) grid.scrollTop = rowTop + rowHeight - view;
  };

  const onScroll = (event: UIEvent<HTMLDivElement>) => {
    const next = Math.floor(event.currentTarget.scrollTop / rowHeight);
    if (next !== top) setTop(next);
  };

  const first = Math.max(0, top - overscan);
  const last = Math.min(lastRow, top + viewRows + overscan);
  const visible: number[] = [];
  const activeRow = active < 0 ? -1 : rowOf(active);
  if (activeRow >= 0 && activeRow < first) visible.push(activeRow);
  for (let row = first; row <= last; row++) visible.push(row);
  if (activeRow > last && activeRow <= lastRow) visible.push(activeRow);

  const template = ['3.5rem', ...table.columns.map((column) => (column.numeric ? 'minmax(6.5rem, 0.8fr)' : 'minmax(9rem, 1.4fr)'))].join(' ');
  const minWidth = 3.5 + table.columns.reduce((sum, column) => sum + (column.numeric ? 6.5 : 9), 0);
  const style = { '--ai-chat-grid-columns': template, '--ai-chat-grid-min': `${minWidth}rem`, '--ai-chat-row': `${rowHeight}px` } as CSSProperties;
  const sortedColumn = sort ? table.columns[sort.column] : undefined;

  return (
    <div className='aiChatDataFrame'>
      <Grid
        ref={gridRef}
        aria-label={label}
        aria-rowcount={total + 1}
        aria-colcount={columnCount}
        active={active}
        onChangeActive={changeActive}
        getNextKey={getNextKey}
        className='aiChatDataGrid'
        style={style}
        onScroll={onScroll}
      >
        <GridRowGroup ref={headRef} className='aiChatDataHead'>
          <GridRow row={-1} aria-rowindex={1} className='aiChatDataRow'>
            <div role='columnheader' aria-colindex={1} className='aiChatDataIndex'>#</div>
            {table.columns.map((column, index) => (
              <GridColumnHeader
                key={column.key}
                col={index + 1}
                value={headerKey(index + 1)}
                aria-colindex={index + 2}
                aria-sort={sort?.column === index ? sort.direction : undefined}
                className={column.numeric ? 'aiChatDataEnd' : undefined}
              >
                <Button size='sm' variant='secondary' appearance='transparent' tabIndex={-1} className='aiChatDataSort' title={column.label} onClick={() => sortBy(index)}>
                  <span className='aiChatTruncate' dir='auto'>{column.label}</span>
                  <Icon size='xs' className='aiChatDataSortIcon'>{sortIcon(sort, index)}</Icon>
                </Button>
              </GridColumnHeader>
            ))}
          </GridRow>
        </GridRowGroup>
        <GridRowGroup className='aiChatDataBody' style={{ blockSize: total * rowHeight }}>
          {visible.map((row) => {
            const source = order ? order[row] : row;
            const cells = table.rows[source] ?? [];

            return (
              <GridRow key={row} row={row} aria-rowindex={row + 2} className='aiChatDataRow' style={{ transform: `translateY(${row * rowHeight}px)` }}>
                <GridRowHeader col={0} value={toKey(row, 0)} className='aiChatDataIndex'>{formatCount.format(row + 1)}</GridRowHeader>
                {table.columns.map((column, index) => {
                  const text = formatCell(cells[index] ?? '');

                  return (
                    <GridCell key={column.key} col={index + 1} value={toKey(row, index + 1)} title={String(text)} className={column.numeric ? 'aiChatDataEnd' : undefined}>
                      <span className='aiChatTruncate' dir='auto'>{text}</span>
                    </GridCell>
                  );
                })}
              </GridRow>
            );
          })}
        </GridRowGroup>
      </Grid>
      {total === 0 && (
        <div className='aiChatDataEmpty'>
          <Text textStyle='label'>No rows</Text>
          <Text textStyle='body-sm' className='aiChatMuted'>The file has a header but no data.</Text>
        </div>
      )}
      <div className='aiChatDataStatus'>
        <Text textStyle='caption' className='aiChatMuted aiChatNumber'>{`${formatCount.format(total)} ${total === 1 ? 'row' : 'rows'}`}</Text>
        <Text textStyle='caption' role='status' className='aiChatMuted aiChatTruncate'>
          {sortedColumn && sort ? `Sorted by ${sortedColumn.label}, ${sort.direction}` : 'Select a column header to sort'}
        </Text>
      </div>
    </div>
  );
}
