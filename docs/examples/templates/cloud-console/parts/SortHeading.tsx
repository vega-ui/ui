import { Button, Icon, TableHeading, type TableHeadingProps } from '@vega-ui/react';
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from '@vega-ui/icons';

export type Direction = 'ascending' | 'descending';

export interface Sort<Key extends string> {
  key: Key
  direction: Direction
}

interface SortHeadingProps<Key extends string> extends TableHeadingProps {
  column: Key
  sort: Sort<Key>
  onSort(column: Key): void
}

export function SortHeading<Key extends string>({ column, sort, onSort, children, ...props }: SortHeadingProps<Key>) {
  const direction = sort.key === column ? sort.direction : undefined;
  let icon = <ArrowUpDownIcon />;
  if (direction === 'ascending') icon = <ArrowUpIcon />;
  if (direction === 'descending') icon = <ArrowDownIcon />;

  return (
    <TableHeading scope='col' aria-sort={direction} {...props}>
      <Button size='sm' variant='secondary' appearance='transparent' className='cloudConsoleSortButton' data-sorted={direction !== undefined || undefined} onClick={() => onSort(column)}>
        {children}
        <Icon size='xs'>{icon}</Icon>
      </Button>
    </TableHeading>
  );
}

export const nextSort = <Key extends string>(sort: Sort<Key>, column: Key): Sort<Key> => {
  if (sort.key !== column) return { key: column, direction: 'ascending' };
  return { key: column, direction: sort.direction === 'ascending' ? 'descending' : 'ascending' };
};
