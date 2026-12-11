import { useItem, useOutput } from '../../internals/widget';
import { useGridContext } from '../contexts';
import { useGridRowContext } from '../contexts';
import { GridKey } from '../types';
import { getCellKey } from '../helpers';

interface UseGridCellOptions {
  value?: GridKey
  col: number
  disabled?: boolean
  selectable: boolean
  data?: Readonly<Record<string, unknown>>
}

export const useGridCell = ({ value, col, disabled = false, selectable, data }: UseGridCellOptions) => {
  const { handle, grid } = useGridContext()
  const { row } = useGridRowContext()

  const key = value ?? getCellKey(row, col)
  const cellData = { ...data, row, col, disabled, selectable }
  const ref = useItem(handle, key, cellData)
  const attrs = useOutput(handle, grid.output.cell, key, cellData)

  return {
    ref,
    props: { ...attrs, 'data-row': row, 'data-col': col, 'data-key': key },
  }
}
