import {
  Badge,
  Link,
  Skeleton,
  Table,
  TableBody,
  TableData,
  TableHead,
  TableHeading,
  TableRow,
  Text,
} from '@vega-ui/react';
import { ReceiptIcon } from '@vega-ui/icons';
import type { Invoice, InvoiceStatus } from '../../data';
import { formatDate, formatMoney } from '../../lib/format';
import { useResource } from '../../lib/useResource';
import { EmptyState, LoadError, Panel } from '../../parts/common';
import { PagedFooter, usePaged } from '../../parts/PagedFooter';

const PAGE_SIZE = 6;
const skeletonRows = Array.from({ length: PAGE_SIZE }, (_, index) => index);

const statusBadges: Record<InvoiceStatus, { label: string, variant: string }> = {
  paid: { label: 'Paid', variant: 'success' },
  open: { label: 'Due', variant: 'info' },
  failed: { label: 'Failed', variant: 'error' },
  refunded: { label: 'Refunded', variant: 'warning' },
};

const receiptOf = (invoice: Invoice) => {
  const lines = [`Invoice ${invoice.number}`, `Issued ${formatDate(invoice.issuedAt)}`, `Amount ${formatMoney(invoice.amount)}`, `Status ${statusBadges[invoice.status].label}`];
  return `data:text/plain;charset=utf-8,${encodeURIComponent(lines.join('\n'))}`;
};

function InvoiceRows({ invoices }: { invoices: Invoice[] }) {
  return invoices.map((invoice) => (
    <TableRow key={invoice.id}>
      <TableData><Text textStyle='label' className='workspaceNumeric workspaceNoWrap'>{invoice.number}</Text></TableData>
      <TableData className='workspaceHideNarrow'><Text textStyle='body-sm' className='workspaceMuted workspaceNoWrap'>{formatDate(invoice.issuedAt)}</Text></TableData>
      <TableData className='workspaceEnd'><Text textStyle='body-sm' className='workspaceNumeric workspaceBreak'>{formatMoney(invoice.amount)}</Text></TableData>
      <TableData><Badge appearance='ghost' variant={statusBadges[invoice.status].variant} className='workspaceBadgeSm'>{statusBadges[invoice.status].label}</Badge></TableData>
      <TableData className='workspaceEnd'>
        <Link href={receiptOf(invoice)} download={`${invoice.number}.txt`} className='workspaceSmallLink' aria-label={`Download ${invoice.number}`}>Download</Link>
      </TableData>
    </TableRow>
  ));
}

function SkeletonRows() {
  return skeletonRows.map((row) => (
    <TableRow key={row}>
      <TableData><Text textStyle='label'><Skeleton>INV-0000000</Skeleton></Text></TableData>
      <TableData className='workspaceHideNarrow'><Text textStyle='body-sm'><Skeleton>Dec 1, 2026</Skeleton></Text></TableData>
      <TableData className='workspaceEnd'><Text textStyle='body-sm'><Skeleton>$384.00</Skeleton></Text></TableData>
      <TableData><Text textStyle='body-sm'><Skeleton>Paid</Skeleton></Text></TableData>
      <TableData className='workspaceEnd'><Text textStyle='body-sm'><Skeleton>Download</Skeleton></Text></TableData>
    </TableRow>
  ));
}

export function InvoicesPanel({ firstCharge }: { firstCharge: Date | null }) {
  const { state, retry } = useResource('invoices');
  const invoices = state.status === 'ready' ? state.data : [];
  const paged = usePaged(invoices, PAGE_SIZE);

  if (state.status === 'error') {
    return (
      <Panel title='Invoices'>
        <LoadError title='Could not load invoices' message={state.message} onRetry={retry} />
      </Panel>
    );
  }

  if (state.status === 'ready' && invoices.length === 0) {
    return (
      <Panel title='Invoices'>
        <EmptyState
          icon={<ReceiptIcon />}
          title='No invoices yet'
          description={firstCharge ? `Your first invoice arrives on ${formatDate(firstCharge)}, when the trial ends.` : 'Invoices appear here after the first charge.'}
        />
      </Panel>
    );
  }

  return (
    <Panel title='Invoices' description='Download a copy for your records.' busy={state.status === 'loading'}>
      <div className='workspaceTabBody'>
        <div className='workspaceTableFrame'>
          <Table className='workspaceTable' aria-label='Invoices'>
            <TableHead>
              <TableRow>
                <TableHeading scope='col'>Invoice</TableHeading>
                <TableHeading scope='col' className='workspaceHideNarrow workspaceDateColumn'>Date</TableHeading>
                <TableHeading scope='col' className='workspaceEnd workspaceAmountColumn'>Amount</TableHeading>
                <TableHeading scope='col' className='workspaceStatusColumn'>Status</TableHeading>
                <TableHeading scope='col' className='workspaceDownloadColumn'><span className='workspaceVisuallyHidden'>File</span></TableHeading>
              </TableRow>
            </TableHead>
            <TableBody>
              {state.status === 'loading' ? <SkeletonRows /> : <InvoiceRows invoices={paged.visible} />}
            </TableBody>
          </Table>
        </div>
        <PagedFooter
          label='Invoice pages'
          page={paged.page}
          pageCount={paged.pageCount}
          start={paged.start}
          shown={paged.visible.length}
          total={paged.total}
          onChangePage={paged.setPage}
        />
      </div>
    </Panel>
  );
}
