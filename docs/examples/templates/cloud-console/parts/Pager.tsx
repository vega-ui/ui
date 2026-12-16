import { Icon, Pagination, PaginationItem, PaginationLink, PaginationList, Text } from '@vega-ui/react';
import { ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';
import { count } from '../format';

type PageItem = number | 'start-gap' | 'end-gap';

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, offset) => from + offset);

const getPageItems = (page: number, total: number): PageItem[] => {
  if (total <= 7) return range(1, total);
  if (page <= 4) return [...range(1, 5), 'end-gap', total];
  if (page >= total - 3) return [1, 'start-gap', ...range(total - 4, total)];
  return [1, 'start-gap', page - 1, page, page + 1, 'end-gap', total];
};

interface PagerProps {
  label: string
  page: number
  pageSize: number
  total: number
  onChangePage(page: number): void
}

export function Pager({ label, page, pageSize, total, onChangePage }: PagerProps) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = Math.min(total, page * pageSize);

  return (
    <div className='cloudConsolePager'>
      <Text textStyle='body-sm' aria-live='polite' className='cloudConsoleMuted cloudConsoleNumeric cloudConsoleNoWrap'>
        {count.format(first)}–{count.format(last)} of {count.format(total)}
      </Text>
      {pages > 1 && (
        <Pagination aria-label={label} size='sm' variant='secondary'>
          <PaginationList>
            <PaginationItem>
              <PaginationLink asChild>
                <button type='button' aria-label='Previous page' disabled={page === 1} onClick={() => onChangePage(page - 1)}>
                  <Icon size='sm'><ChevronLeftIcon className='cloudConsoleDirectional' /></Icon>
                </button>
              </PaginationLink>
            </PaginationItem>
            {getPageItems(page, pages).map((item) => {
              if (typeof item === 'string') return <PaginationItem key={item} aria-hidden>…</PaginationItem>;

              return (
                <PaginationItem key={item} className='cloudConsolePageNumber'>
                  <PaginationLink asChild current={item === page}>
                    <button type='button' onClick={() => onChangePage(item)}>{item}</button>
                  </PaginationLink>
                </PaginationItem>
              );
            })}
            <PaginationItem>
              <PaginationLink asChild>
                <button type='button' aria-label='Next page' disabled={page === pages} onClick={() => onChangePage(page + 1)}>
                  <Icon size='sm'><ChevronRightIcon className='cloudConsoleDirectional' /></Icon>
                </button>
              </PaginationLink>
            </PaginationItem>
          </PaginationList>
        </Pagination>
      )}
    </div>
  );
}

export const pageOf = <Item,>(items: Item[], page: number, size: number) => items.slice((page - 1) * size, page * size);
