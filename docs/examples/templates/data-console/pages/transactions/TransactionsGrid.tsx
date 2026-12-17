import { useLayoutEffect, useRef, useState, type CSSProperties, type UIEvent } from 'react';
import {
  Button,
  Grid,
  GridCell,
  GridRow,
  GridRowGroup,
  GridRowHeader,
  Text,
  type GridIntent,
} from '@vega-ui/react';
import type { TransactionSource } from '../../data';
import { count, mediumDate, money, plural } from '../../format';
import { Status } from '../../parts/Status';

const COLS = 6;
const AMOUNT_COL = 5;
const VIEW_ROWS = 28;
const OVERSCAN = 8;
const PAGE_ROWS = 15;
const MAX_HEIGHT = 8_000_000;

export const columns = ['#', 'Date', 'Counterparty', 'Category', 'Status', 'Amount'];

const toKey = (row: number, col: number) => row * COLS + col;
const rowOf = (key: number) => Math.floor(key / COLS);
const colOf = (key: number) => key % COLS;
const compareKeys = (left: number, right: number) => left - right;

const getView = (grid: HTMLElement, head: HTMLElement | null) => grid.clientHeight - (head === null ? 0 : head.offsetHeight);

const getRatio = (naturalHeight: number, view: number) => {
  if (naturalHeight <= MAX_HEIGHT) return 1;
  return (naturalHeight - view) / (MAX_HEIGHT - view);
};

interface TransactionsGridProps {
  labelId: string
  source: TransactionSource
  rows: Int32Array | null
  rowHeight: number
}

export function TransactionsGrid({ labelId, source, rows, rowHeight }: TransactionsGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const topRef = useRef(0);
  const targetRef = useRef<number | null>(null);
  const [scroll, setScroll] = useState({ offset: 0, view: VIEW_ROWS * rowHeight });
  const [active, setActive] = useState(toKey(0, 1));
  const [selected, setSelected] = useState<number[]>([]);
  const total = rows === null ? source.count : rows.length;
  const lastRow = total - 1;
  const naturalHeight = total * rowHeight;
  const ratio = getRatio(naturalHeight, scroll.view);
  const virtualTop = scroll.offset * ratio;
  const top = Math.floor(virtualTop / rowHeight);
  const shift = scroll.offset - virtualTop;

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (grid === null) return;

    const view = getView(grid, headRef.current);
    grid.scrollTop = (topRef.current * rowHeight) / getRatio(total * rowHeight, view);
  }, [rowHeight, total]);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    const target = targetRef.current;
    if (grid === null || target === null) return;

    targetRef.current = null;
    grid.scrollTop = target;
  });

  const indexOf = (row: number) => (rows === null ? row : rows[row]);

  const getNextKey = (intent: GridIntent, from: number, next: number | undefined) => {
    const row = rowOf(from);
    const col = colOf(from);

    if (intent === 'up') return row > 0 ? toKey(row - 1, col) : undefined;
    if (intent === 'down') return row < lastRow ? toKey(row + 1, col) : undefined;
    if (intent === 'pageUp') return toKey(Math.max(0, row - PAGE_ROWS), col);
    if (intent === 'pageDown') return toKey(Math.min(lastRow, row + PAGE_ROWS), col);
    if (intent === 'gridStart') return toKey(0, 1);
    if (intent === 'gridEnd') return toKey(lastRow, COLS - 1);

    return next;
  };

  const resolveRange = (start: number, end: number) => {
    const firstRow = Math.min(rowOf(start), rowOf(end));
    const lastSelectedRow = Math.max(rowOf(start), rowOf(end));
    const firstCol = Math.max(1, Math.min(colOf(start), colOf(end)));
    const lastCol = Math.max(colOf(start), colOf(end));
    const keys: number[] = [];

    for (let row = firstRow; row <= lastSelectedRow; row += 1) {
      for (let col = firstCol; col <= lastCol; col += 1) keys.push(toKey(row, col));
    }

    return keys;
  };

  const onScroll = (event: UIEvent<HTMLDivElement>) => {
    const grid = event.currentTarget;
    const offset = grid.scrollTop;
    const view = getView(grid, headRef.current);
    const next = Math.floor((offset * getRatio(naturalHeight, view)) / rowHeight);
    if (ratio === 1 && next === top) return;

    topRef.current = next;
    setScroll({ offset, view });
  };

  const changeActive = (key: number) => {
    setActive(key);
    const grid = gridRef.current;
    if (ratio === 1 || grid === null) return;

    const view = getView(grid, headRef.current);
    const rowTop = rowOf(key) * rowHeight;
    let nextTop = virtualTop;
    if (rowTop < virtualTop) nextTop = rowTop;
    if (rowTop + rowHeight > virtualTop + view) nextTop = rowTop + rowHeight - view;
    if (nextTop === virtualTop) return;

    const offset = nextTop / getRatio(naturalHeight, view);
    topRef.current = Math.floor(nextTop / rowHeight);
    targetRef.current = offset;
    setScroll({ offset, view });
  };

  const first = Math.max(0, top - OVERSCAN);
  const last = Math.min(lastRow, top + VIEW_ROWS + OVERSCAN);
  const visible: number[] = [];
  const activeRow = rowOf(active);

  if (activeRow < first) visible.push(activeRow);
  for (let row = first; row <= last; row += 1) visible.push(row);
  if (activeRow > last && activeRow <= lastRow) visible.push(activeRow);

  let sum = 0;
  let amounts = 0;
  for (const key of selected) {
    if (colOf(key) !== AMOUNT_COL) continue;
    sum += source.getTransaction(indexOf(rowOf(key))).amount;
    amounts += 1;
  }

  return (
    <div className='dataConsoleGridFrame'>
      <Grid
        ref={gridRef}
        aria-labelledby={labelId}
        aria-rowcount={total + 1}
        aria-colcount={COLS}
        selection='multiple'
        active={active}
        onChangeActive={changeActive}
        value={selected}
        onChangeValue={setSelected}
        getNextKey={getNextKey}
        compare={compareKeys}
        resolveRange={resolveRange}
        className='dataConsoleGrid'
        style={{ '--row-height': `${rowHeight}px` } as CSSProperties}
        onScroll={onScroll}
      >
        <GridRowGroup ref={headRef} className='dataConsoleGridHead'>
          <GridRow row={-1} aria-rowindex={1} className='dataConsoleGridRow'>
            {columns.map((column, col) => (
              <div key={column} role='columnheader' aria-colindex={col + 1} className={col === AMOUNT_COL ? 'dataConsoleGridEnd' : undefined}>
                {column}
              </div>
            ))}
          </GridRow>
        </GridRowGroup>
        <GridRowGroup className='dataConsoleGridBody' style={{ blockSize: Math.min(naturalHeight, MAX_HEIGHT) }}>
          {visible.map((row) => {
            const transaction = source.getTransaction(indexOf(row));

            return (
              <GridRow
                key={row}
                row={row}
                aria-rowindex={row + 2}
                className='dataConsoleGridRow'
                style={{ transform: `translateY(${row * rowHeight + shift}px)` }}
              >
                <GridRowHeader col={0} value={toKey(row, 0)} className='dataConsoleGridIndex'>{count.format(row + 1)}</GridRowHeader>
                <GridCell col={1} value={toKey(row, 1)}>{mediumDate.format(transaction.date)}</GridCell>
                <GridCell col={2} value={toKey(row, 2)} title={transaction.counterparty}>
                  <span className='dataConsoleTruncate'>{transaction.counterparty}</span>
                </GridCell>
                <GridCell col={3} value={toKey(row, 3)} className='dataConsoleMuted'>
                  <span className='dataConsoleTruncate'>{transaction.category}</span>
                </GridCell>
                <GridCell col={4} value={toKey(row, 4)}>
                  {transaction.pending ? <Status tone='warning'>Pending</Status> : <Status tone='neutral'>Posted</Status>}
                </GridCell>
                <GridCell
                  col={AMOUNT_COL}
                  value={toKey(row, AMOUNT_COL)}
                  className='dataConsoleGridEnd'
                  data-positive={transaction.amount > 0 || undefined}
                >
                  {money.format(transaction.amount)}
                </GridCell>
              </GridRow>
            );
          })}
        </GridRowGroup>
      </Grid>
      <div className='dataConsoleStatusBar'>
        <Text textStyle='caption' className='dataConsoleMuted dataConsoleNumeric'>
          Row {count.format(activeRow + 1)} of {count.format(total)}
        </Text>
        <div className='dataConsoleStatusSelection'>
          <Text textStyle='caption' role='status' className='dataConsoleNumeric dataConsoleTruncate'>
            {selected.length === 0
              ? 'Shift + arrows or drag to add up amounts'
              : `${plural(selected.length, 'cell')} · ${plural(amounts, 'amount')} · Sum ${money.format(sum)}`}
          </Text>
          <Button size='sm' variant='secondary' appearance='transparent' disabled={selected.length === 0} onClick={() => setSelected([])}>
            Clear
          </Button>
        </div>
      </div>
    </div>
  );
}
