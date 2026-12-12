export type { GridIntent, GridWrap } from '@vega-ui/core'
export type { GridKey, GridLayoutCell, GridKeyMatcher, GridKeys, GridSelection, GridRangePosition } from '@vega-ui/widgets/grid'

export interface GridApiRef<Key> {
  focus(key?: Key): void
}

export type GridItemSize = 'sm' | 'md' | 'lg' | (string & {})
export type GridItemVariant = 'primary' | 'secondary' | (string & {})
