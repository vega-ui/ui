import type { Billing } from '../data';
import { useResource } from '../lib/useResource';
import { LoadError, PageHeader } from '../parts/common';
import { CancelPanel } from './billing/CancelPanel';
import { InvoicesPanel } from './billing/InvoicesPanel';
import { PaymentPanel } from './billing/PaymentPanel';
import { PlanPanel } from './billing/PlanPanel';
import { UsagePanel } from './billing/UsagePanel';

const placeholderBilling: Billing = {
  plan: 'pro',
  cycle: 'monthly',
  seats: 30,
  usedSeats: 24,
  apiCalls: 0,
  apiLimit: 1,
  storage: [
    { id: 'documents', label: 'Documents', gigabytes: 0 },
    { id: 'media', label: 'Media', gigabytes: 0 },
    { id: 'backups', label: 'Backups', gigabytes: 0 },
    { id: 'other', label: 'Other', gigabytes: 0 },
  ],
  storageLimit: 1,
  card: { brand: 'Visa', last4: '0000', expiry: '2030-01-01' },
  renewsAt: new Date(),
  endsAt: null,
};

export function BillingPage() {
  const { state, retry, update } = useResource('billing');
  const loading = state.status === 'loading';
  const billing = state.status === 'ready' ? state.data : placeholderBilling;
  const trial = state.status === 'ready' && state.data.card === null;

  return (
    <>
      <PageHeader title='Billing' description='Your plan, seats, payment method and invoices.' />
      {state.status === 'error' && <LoadError title='Could not load billing' message={state.message} onRetry={retry} />}
      {state.status !== 'error' && (
        <div className='workspaceSections'>
          <PlanPanel key={`plan-${state.status}-${billing.plan}-${billing.cycle}-${billing.seats}`} billing={billing} loading={loading} onSaved={update} />
          <UsagePanel billing={billing} loading={loading} />
          <PaymentPanel billing={billing} loading={loading} onSaved={update} />
          <InvoicesPanel firstCharge={trial ? billing.renewsAt : null} />
          {state.status === 'ready' && <CancelPanel billing={billing} onChanged={update} />}
        </div>
      )}
    </>
  );
}
