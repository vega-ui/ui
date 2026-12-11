import { FC, HTMLAttributes, PropsWithChildren, Ref } from 'react';
import style from './style.module.css'
import { csx } from '@vega-ui/utils';
import { useMergeRefs } from '@vega-ui/hooks';
import { useGridCell } from '../../hooks';
import { Slot } from '../../../Slot';
import { GridKey } from '../../types';

export interface GridCellProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Column index of the cell (0-based). Together with the `row` of its `GridRow` it places the cell
   * for the keyboard navigation and orders the cells when the grid has no `compare`.
   */
  col: number;

  /**
   * External ref to the cell root element, merged with the internal registration ref.
   */
  ref?: Ref<HTMLDivElement>;

  /**
   * Stable key that identifies the cell: what `value` of the Grid holds when the cell is selected.
   * If omitted, a key is derived as `${row}:${col}` from row/col.
   */
  value?: GridKey;

  /**
   * When `true`, renders children via `Slot` and forwards props/refs to the child
   * element instead of using a native `<div>`.
   *
   * The child gets `role="gridcell"` too, so a `<button>` child is announced as a cell and still runs on a click,
   * Enter and Space. A link cannot take that role: put it inside the cell with `tabIndex={-1}`, as any control that
   * should be announced for what it is, `<GridCell><a href='…' tabIndex={-1}>…</a></GridCell>`. Enter and F2 move
   * the focus into it and Escape brings it back.
   *
   * @default false
   */
  asChild?: boolean;

  /**
   * Marks the cell as disabled with `aria-disabled`, like `disabled` on an `<option>`: it stays focusable,
   * cannot be selected, and a range never starts or ends on it. With `cells` on the Grid the cell is also disabled
   * when its entry there has `disabled: true`. A cell the keyboard should skip is not a `GridCell`:
   * render a plain element with `role="gridcell"` in its place.
   */
  disabled?: boolean;
}

/**
 * GridCell registers itself in the Grid, exposes ARIA roles/attributes,
 * and manages focusability based on the grid’s active cell. In a grid with
 * `selection` it has `aria-selected`, and a click, Enter or Space selects it.
 * With `selection='range'` the selected cells have `data-range`: `start`, `between` or `end`.
 */
export const GridCell: FC<PropsWithChildren<GridCellProps>> = ({
  children,
  asChild,
  ref,
  col,
  className,
  disabled,
  value,
  ...props
}) => {
  const Element = asChild ? Slot : 'div'
  const cell = useGridCell({ value, col, disabled, selectable: true })
  const cellRef = useMergeRefs([ref, cell.ref])

  return (
    <Element
      {...cell.props}
      ref={cellRef}
      className={csx(style.cell, className)}
      {...props}
    >
      {children}
    </Element>
  )
}
