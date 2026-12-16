import { useState } from 'react';
import { Alert, AlertContent, AlertIcon, Button, Spinner, Text } from '@vega-ui/react';
import { InfoIcon } from '@vega-ui/icons';
import { daysBetween, type Period } from '../data';
import { PageHeader } from '../parts/CardHeader';
import { ErrorState } from '../parts/States';
import { useRequest } from '../parts/useRequest';
import { ActivityCard } from './dashboard/ActivityCard';
import { ChannelsCard } from './dashboard/ChannelsCard';
import { KpiCards } from './dashboard/KpiCards';
import { PeriodPicker, getRange, type Range } from './dashboard/PeriodPicker';
import { ProductsCard } from './dashboard/ProductsCard';
import { RevenueChart } from './dashboard/RevenueChart';
import { TargetsCard } from './dashboard/TargetsCard';
import type { PageProps } from './types';

export function DashboardPage({ api, onNavigate }: PageProps) {
  const [period, setPeriod] = useState<Period>('30d');
  const [range, setRange] = useState<Range>(() => getRange('30d', ['', '']));
  const { state, retry, pending } = useRequest(api.loadDashboard, range.join('/'));
  const data = state.status === 'ready' ? state.data : null;
  const empty = data !== null && data.kpis.every((kpi) => kpi.value === 0);
  const comparison = `vs prior ${daysBetween(range[0], range[1])} days`;

  const changePeriod = (next: Period, nextRange: Range) => {
    setPeriod(next);
    setRange(nextRange);
  };

  return (
    <div className='dataConsolePage' aria-busy={state.status === 'loading' || pending || undefined}>
      <PageHeader title='Dashboard' description='Sales, refunds and fulfilment across all channels.'>
        {pending && <Spinner size={3} aria-label='Updating the dashboard' />}
        <PeriodPicker period={period} range={range} onChange={changePeriod} />
      </PageHeader>
      {state.status === 'error' && (
        <ErrorState title='The dashboard could not be loaded' message={state.message} onRetry={retry} />
      )}
      {empty && (
        <Alert variant='info' className='dataConsoleAlert'>
          <AlertIcon><InfoIcon /></AlertIcon>
          <AlertContent>
            <Text>Your books are empty</Text>
            <Text textStyle='body-sm'>Import a bank statement or record the first order to see revenue, orders and refunds here.</Text>
          </AlertContent>
          <Button size='sm' variant='secondary' appearance='ghost' className='dataConsoleAlertAction' onClick={() => onNavigate('transactions')}>Import</Button>
        </Alert>
      )}
      {state.status !== 'error' && (
        <div className='dataConsoleDashboard'>
          <KpiCards kpis={data?.kpis ?? null} comparison={comparison} />
          <RevenueChart series={data?.series ?? null} />
          <ChannelsCard channels={data?.channels ?? null} />
          <ActivityCard activity={data?.activity ?? null} />
          <TargetsCard targets={data?.targets ?? null} />
          <ProductsCard products={data?.products ?? null} />
        </div>
      )}
    </div>
  );
}
