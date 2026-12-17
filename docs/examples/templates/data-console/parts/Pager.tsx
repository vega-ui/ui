import { Icon, Pagination, PaginationItem, PaginationLink, PaginationList, SelectOption, Text } from '@vega-ui/react';
import { ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';
import { count } from '../format';
import { SelectField } from './fields';

type PageItem = number | 'start-gap' | 'end-gap';

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, offset) => from + offset);

const getPageItems = (page: number, total: number): PageItem[] => {
  if (total <= 7) return range(1, total);
  if (page <= 4) return [...range(1, 5), 'end-gap', total];
  if (page >= total - 3) return [1, 'start-gap', ...range(total - 4, total)];
  return [1, 'start-gap', page - 1, page, page + 1, 'end-gap', total];
};

const pageSizes = [10, 25, 50];

interface PagerProps {
  label: string
  page: number
  pageSize: number
  total: number
  onChangePage(page: number): void
  onChangePageSize(size: number): void
}

export function Pager({ label, page, pageSize, total, onChangePage, onChangePageSize }: PagerProps) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = Math.min(total, page * pageSize);

  return (
    <div className='dataConsolePager'>
      <div className='dataConsolePagerSize'>
        <Text textStyle='body-sm' aria-hidden='true' className='dataConsoleMuted dataConsoleNoWrap'>Rows</Text>
        <SelectField<number>
          label='Rows per page'
          value={pageSize}
          onChangeValue={(size) => {
            if (size !== null) onChangePageSize(size);
          }}
          className='dataConsolePageSize'
        >
          {pageSizes.map((size) => <SelectOption key={size} value={size}>{size}</SelectOption>)}
        </SelectField>
        <Text textStyle='body-sm' aria-live='polite' className='dataConsoleMuted dataConsoleNumeric dataConsoleNoWrap'>
          {count.format(first)}–{count.format(last)} of {count.format(total)}
        </Text>
      </div>
      <Pagination aria-label={label} size='sm' variant='secondary'>
        <PaginationList>
          <PaginationItem>
            <PaginationLink asChild>
              <button type='button' aria-label='Previous page' disabled={page === 1} onClick={() => onChangePage(page - 1)}>
                <Icon><ChevronLeftIcon className='dataConsoleDirectional' /></Icon>
              </button>
            </PaginationLink>
          </PaginationItem>
          {getPageItems(page, pages).map((item) => {
            if (typeof item === 'string') return <PaginationItem key={item} aria-hidden>…</PaginationItem>;

            return (
              <PaginationItem key={item} className='dataConsolePageNumber'>
                <PaginationLink asChild current={item === page}>
                  <button type='button' onClick={() => onChangePage(item)}>{item}</button>
                </PaginationLink>
              </PaginationItem>
            );
          })}
          <PaginationItem>
            <PaginationLink asChild>
              <button type='button' aria-label='Next page' disabled={page === pages} onClick={() => onChangePage(page + 1)}>
                <Icon><ChevronRightIcon className='dataConsoleDirectional' /></Icon>
              </button>
            </PaginationLink>
          </PaginationItem>
        </PaginationList>
      </Pagination>
    </div>
  );
}
