import { FC } from 'react';
import { csx } from '@vega-ui/utils';
import { useMergeRefs } from '@vega-ui/hooks';
import { GridCellProps, GridItem, GridItemSize, GridItemVariant } from '../../../Grid';
import { useGridCell } from '../../../Grid/hooks';
import { useDayPickerInternalContext } from '../../contexts';
import style from '../../style.module.css';

export interface DayPickerItemProps extends Omit<GridCellProps, 'value' | 'asChild'> {
  /**
   * Date of the cell as a `YYYY-MM-DD` string, used as its key in the grid.
   */
  value?: string

  /**
   * Marks the day as disabled with `aria-disabled`: it cannot be selected, and the keyboard
   * skips it like a date of `disabledDates`.
   */
  disabled?: boolean

  /**
   * Marks the day as a day of another month, shown to fill the rows of the month, with `data-outside-month`.
   * A click selects it like any day and moves the focus to it in its own month; the keyboard and the tab stop
   * never land on it, so a day shown in two months is reached in the month it belongs to.
   */
  outsideMonth?: boolean

  /**
   * Controls the item’s visual size. Defaults to the size of the DayPicker.
   */
  size?: GridItemSize

  /**
   * Color of the selected item. Defaults to the variant of the DayPicker.
   */
  variant?: GridItemVariant
}

/**
 * DayPickerItem is a day cell of the DayPicker: a grid cell keyed by its
 * `YYYY-MM-DD` value with the look of GridItem. The size and variant
 * come from the DayPicker unless set on the item. An item without `value` is an empty cell
 * with `data-empty`: out of the keyboard navigation, the selection and the pointer.
 */
export const DayPickerItem: FC<DayPickerItemProps> = ({ value, col, disabled, outsideMonth, ref, size, variant, className, children, ...props }) => {
  const { size: _size, variant: _variant } = useDayPickerInternalContext()
  const key = outsideMonth ? undefined : value
  const data = outsideMonth ? { date: value } : undefined
  const cell = useGridCell({ value: key, col, disabled, selectable: true, data })
  const cellRef = useMergeRefs([ref, cell.ref])

  return (
    <GridItem
      {...cell.props}
      ref={cellRef}
      size={size ?? _size}
      variant={variant ?? _variant}
      data-outside-month={outsideMonth || undefined}
      data-empty={value === undefined || undefined}
      className={csx(style.item, className)}
      {...props}
    >
      {children}
    </GridItem>
  )
}
