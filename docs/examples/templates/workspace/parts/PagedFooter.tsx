import { useState } from 'react';
import {
  Icon,
  Pagination,
  PaginationItem,
  PaginationLink,
  PaginationList,
  Text,
} from '@vega-ui/react';
import { ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';
import { formatNumber } from '../lib/format';

type PageItem = number | 'start-gap' | 'end-gap';

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, offset) => from + offset);

const getPageItems = (page: number, total: number): PageItem[] => {
  if (total <= 5) return range(1, total);
  if (page <= 3) return [...range(1, 3), 'end-gap', total];
  if (page >= total - 2) return [1, 'start-gap', ...range(total - 2, total)];
  return [1, 'start-gap', page, 'end-gap', total];
};

export const usePaged = <Item,>(items: Item[], size: number) => {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(page, pageCount);
  const start = (current - 1) * size;

  return {
    page: current,
    pageCount,
    start,
    visible: items.slice(start, start + size),
    total: items.length,
    setPage,
  };
};

interface PagedFooterProps {
  label: string
  page: number
  pageCount: number
  start: number
  shown: number
  total: number
  onChangePage(page: number): void
}

export function PagedFooter({ label, page, pageCount, start, shown, total, onChangePage }: PagedFooterProps) {
  if (total === 0) return null;

  return (
    <div className='workspacePagedFooter'>
      <Text textStyle='body-sm' className='workspaceMuted workspaceNumeric' aria-live='polite'>
        {formatNumber(start + 1)}–{formatNumber(start + shown)} of {formatNumber(total)}
      </Text>
      {pageCount > 1 && (
        <Pagination aria-label={label} size='sm'>
          <PaginationList>
            <PaginationItem>
              <PaginationLink asChild>
                <button type='button' aria-label='Previous page' disabled={page === 1} onClick={() => onChangePage(page - 1)}>
                  <Icon className='workspaceDirectional'><ChevronLeftIcon /></Icon>
                </button>
              </PaginationLink>
            </PaginationItem>
            {getPageItems(page, pageCount).map((item) => {
              if (typeof item === 'string') return <PaginationItem key={item} aria-hidden>…</PaginationItem>;

              return (
                <PaginationItem key={item}>
                  <PaginationLink asChild current={item === page}>
                    <button type='button' aria-label={`Page ${item}`} className='workspaceNumeric' onClick={() => onChangePage(item)}>
                      {formatNumber(item)}
                    </button>
                  </PaginationLink>
                </PaginationItem>
              );
            })}
            <PaginationItem>
              <PaginationLink asChild>
                <button type='button' aria-label='Next page' disabled={page === pageCount} onClick={() => onChangePage(page + 1)}>
                  <Icon className='workspaceDirectional'><ChevronRightIcon /></Icon>
                </button>
              </PaginationLink>
            </PaginationItem>
          </PaginationList>
        </Pagination>
      )}
    </div>
  );
}
