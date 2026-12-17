import { FC, HTMLAttributes, PropsWithChildren, Ref } from 'react';
import { csx } from '@vega-ui/utils';
import { GridItemSize, GridItemVariant } from '../../types';
import style from './style.module.css';

export interface GridItemProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Ref to the item element.
   */
  ref?: Ref<HTMLDivElement>

  /**
   * Controls the item’s visual size. Without it, the item takes the inherited
   * `--grid-item-size`, `--grid-item-font-size` and `--grid-item-line-height`
   * of a picker, and the `md` size otherwise.
   */
  size?: GridItemSize

  /**
   * Color of the selected item. Without it, the item takes the inherited
   * `--grid-item-selected-*` colors of a picker, and the `secondary` colors otherwise.
   */
  variant?: GridItemVariant
}

/**
 * GridItem is the look of a selectable cell: sizes, the selected state,
 * the range from start to end, and the disabled state. It has no behavior of its own
 * and is placed inside `<GridCell asChild>`, which gives it the role, focus,
 * `aria-selected`, `aria-disabled` and `data-range`.
 */
export const GridItem: FC<PropsWithChildren<GridItemProps>> = ({ size, variant, className, ...props }) => {
  return <div data-size={size} data-variant={variant} className={csx(style.item, className)} {...props} />
}
