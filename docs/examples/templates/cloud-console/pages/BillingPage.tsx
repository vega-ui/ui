import { useId, useState, type CSSProperties, type FormEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Badge,
  Button,
  Card,
  HelperText,
  Label,
  Meter,
  MeterTrack,
  MeterStack,
  MeterStackSegment,
  Skeleton,
  Slider,
  SliderRange,
  SliderThumb,
  SliderThumbIndicator,
  SliderThumbInput,
  SliderTrack,
  Text,
} from '@vega-ui/react';
import { CircleAlertIcon, TrendingUpIcon } from '@vega-ui/icons';
import type { Billing, Cluster } from '../data';
import { useConsole } from '../lib/context';
import { useClusters } from '../lib/store';
import { useResource } from '../lib/useResource';
import { compactMoney, money, monthName, percent } from '../format';
import { CardHeader, ErrorState, PageHeader } from '../parts/common';
import { NumberInput } from '../parts/fields';

const serviceColors = ['blue', 'beryl', 'purple', 'amber', 'pink', 'gray'];
const TOP_CLUSTERS = 8;
const BUDGET_LIMIT = 100_000_000;

const amount = (value: number) => (value >= 10_000_000 ? compactMoney.format(value) : money.format(value));

const swatch = (index: number) => ({ '--swatch': `var(--color-${serviceColors[index % serviceColors.length]}-accent-500)` } as CSSProperties);

function Summary({ billing }: { billing: Billing }) {
  const used = billing.monthToDate / billing.budget;
  const projected = billing.forecast / billing.budget;
  const over = projected > 1;

  return (
    <div className='cloudConsoleBillingKpis'>
      <Card size='sm' className='cloudConsoleCard'>
        <Text textStyle='caption' className='cloudConsoleMuted'>Month to date</Text>
        <Text textStyle='title' className='cloudConsoleNumeric cloudConsoleKpiValue'>{amount(billing.monthToDate)}</Text>
        <Text textStyle='caption' className='cloudConsoleMuted'>Updated every hour</Text>
      </Card>
      <Card size='sm' className='cloudConsoleCard'>
        <Text textStyle='caption' className='cloudConsoleMuted'>Forecast for {monthName.format(Date.now())}</Text>
        <Text textStyle='title' className='cloudConsoleNumeric cloudConsoleKpiValue'>{amount(billing.forecast)}</Text>
        <Text textStyle='caption' className={over ? 'cloudConsoleWarnText' : 'cloudConsoleMuted'}>
          {over ? `${percent.format(projected - 1)} over budget at this pace` : `${percent.format(1 - projected)} under budget`}
        </Text>
      </Card>
      <Card size='sm' className='cloudConsoleCard cloudConsoleBudgetCard'>
        <div className='cloudConsoleSpread'>
          <Text textStyle='caption' className='cloudConsoleMuted'>Budget</Text>
          {used >= billing.threshold && <Badge variant='warning'>Alert sent</Badge>}
        </div>
        <Text textStyle='title' className='cloudConsoleNumeric cloudConsoleKpiValue'>{percent.format(used)} <span className='cloudConsoleKpiOf'>of {amount(billing.budget)}</span></Text>
        <div className='cloudConsoleBudgetMeter' style={{ '--threshold': `${Math.min(100, billing.threshold * 100)}%` } as CSSProperties}>
          <Meter size='sm' value={Math.min(used, 1)} max={1} low={billing.threshold * 0.85} high={billing.threshold} optimum={0} aria-label='Budget used' aria-valuetext={`${percent.format(used)} of budget used`}>
            <MeterTrack />
          </Meter>
          <span className='cloudConsoleThresholdMark' aria-hidden='true' />
        </div>
      </Card>
    </div>
  );
}

function Services({ billing }: { billing: Billing }) {
  const titleId = useId();
  const total = billing.byService.reduce((sum, item) => sum + item.cost, 0);
  const ordered = [...billing.byService].sort((left, right) => right.cost - left.cost);

  return (
    <Card size='sm' aria-labelledby={titleId} className='cloudConsoleCard'>
      <CardHeader id={titleId} title='By service' description='This month so far' />
      <MeterStack size='sm' max={Math.max(1, total)} aria-label='Cost by service'>
        {ordered.map((item, index) => (
          <MeterStackSegment
            key={item.id}
            value={item.cost}
            aria-label={item.label}
            aria-valuetext={`${amount(item.cost)}, ${percent.format(total === 0 ? 0 : item.cost / total)}`}
            style={{ '--meter-stack-segment-color': `var(--color-${serviceColors[index % serviceColors.length]}-accent-500)` } as CSSProperties}
          />
        ))}
      </MeterStack>
      <ul className='cloudConsoleCostList'>
        {ordered.map((item, index) => (
          <li key={item.id} className='cloudConsoleCostRow'>
            <span className='cloudConsoleCostSwatch' style={swatch(index)} aria-hidden='true' />
            <Text textStyle='body-sm' className='cloudConsoleTruncate' title={item.label}>{item.label}</Text>
            <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>{percent.format(total === 0 ? 0 : item.cost / total)}</Text>
            <Text textStyle='body-sm' className='cloudConsoleNumeric cloudConsoleEnd'>{amount(item.cost)}</Text>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function ClusterCosts({ clusters }: { clusters: Cluster[] }) {
  const { navigate } = useConsole();
  const titleId = useId();
  const ordered = [...clusters].sort((left, right) => right.monthlyCost - left.monthlyCost);
  const top = ordered.slice(0, TOP_CLUSTERS);
  const rest = ordered.slice(TOP_CLUSTERS).reduce((sum, cluster) => sum + cluster.monthlyCost, 0);
  const max = Math.max(1, top[0]?.monthlyCost ?? 1);

  return (
    <Card size='sm' aria-labelledby={titleId} className='cloudConsoleCard'>
      <CardHeader id={titleId} title='By cluster' description='Monthly run rate' />
      {clusters.length === 0 && <Text textStyle='body-sm' className='cloudConsoleMuted'>No clusters, no compute cost. The control plane is free until you create one.</Text>}
      <ul className='cloudConsoleCostList'>
        {top.map((cluster) => (
          <li key={cluster.id} className='cloudConsoleClusterCost'>
            <button type='button' className='cloudConsoleRowLink cloudConsoleTruncate' title={cluster.name} onClick={() => navigate({ page: 'service', serviceId: cluster.id, tab: 'settings' })}>{cluster.name}</button>
            <span className='cloudConsoleCostBar' aria-hidden='true'><span style={{ inlineSize: `${(cluster.monthlyCost / max) * 100}%` }} /></span>
            <Text textStyle='body-sm' className='cloudConsoleNumeric cloudConsoleEnd'>{amount(cluster.monthlyCost)}</Text>
          </li>
        ))}
      </ul>
      {rest > 0 && <Text textStyle='caption' className='cloudConsoleMuted'>{ordered.length - TOP_CLUSTERS} more clusters · {amount(rest)}</Text>}
    </Card>
  );
}

function Trend({ billing }: { billing: Billing }) {
  const titleId = useId();
  const max = Math.max(1, ...billing.trend.map((item) => item.cost), billing.forecast) * 1.15;
  const budgetVisible = billing.budget <= max;
  const last = billing.trend[billing.trend.length - 1];
  const previous = billing.trend[billing.trend.length - 2];
  const change = previous === undefined || previous.cost === 0 ? 0 : billing.forecast / previous.cost - 1;

  return (
    <Card size='sm' aria-labelledby={titleId} className='cloudConsoleCard cloudConsoleTrendCard'>
      <CardHeader
        id={titleId}
        title='Monthly trend'
        description={`Last 12 months · forecast ${change >= 0 ? 'up' : 'down'} ${percent.format(Math.abs(change))} from ${monthName.format(previous?.month ?? Date.now())}`}
        action={<TrendingUpIcon width='1.1em' height='1.1em' className='cloudConsoleMuted' aria-hidden='true' />}
      />
      <div className='cloudConsoleTrend' style={{ '--budget': `${(billing.budget / max) * 100}%` } as CSSProperties}>
        {budgetVisible && <span className='cloudConsoleBudgetLine' aria-hidden='true'><Text textStyle='caption'>Budget {amount(billing.budget)}</Text></span>}
        <ol className='cloudConsoleBars' aria-label='Cost per month'>
          {billing.trend.map((item) => {
            const current = item === last;
            return (
              <li key={item.month} className='cloudConsoleBar' data-current={current || undefined}>
                <span className='cloudConsoleBarTrack' aria-hidden='true'>
                  {current && <span className='cloudConsoleBarForecast' style={{ blockSize: `${(billing.forecast / max) * 100}%` }} />}
                  <span className='cloudConsoleBarFill' style={{ blockSize: `${(item.cost / max) * 100}%` }} />
                </span>
                <Text textStyle='caption' className='cloudConsoleMuted'>{monthName.format(item.month)}</Text>
                <span className='cloudConsoleVisuallyHidden'>{amount(item.cost)}{current ? `, forecast ${amount(billing.forecast)}` : ''}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </Card>
  );
}

function BudgetForm({ billing, onSaved }: { billing: Billing, onSaved(billing: Billing): void }) {
  const { api, notify } = useConsole();
  const id = useId();
  const [budget, setBudget] = useState(billing.budget);
  const [threshold, setThreshold] = useState(Math.round(billing.threshold * 100));
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');
  const invalid = Number.isNaN(budget) || budget < 100 || budget > BUDGET_LIMIT;
  const dirty = budget !== billing.budget || threshold !== Math.round(billing.threshold * 100);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (invalid || !dirty) return;
    setPending(true);
    setFailure('');
    try {
      onSaved(await api.saveBudget(budget, threshold / 100));
      notify({ tone: 'success', title: 'Budget saved', description: `We email owners at ${threshold}% of ${money.format(budget)}.` });
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'The budget was not saved.');
    }
    setPending(false);
  };

  return (
    <Card size='sm' className='cloudConsoleCard'>
      <CardHeader title='Budget and alert' description='Owners and admins get an email and a console notification.' />
      <form noValidate onSubmit={submit} className='cloudConsoleBudgetForm'>
        <div className='cloudConsoleField'>
          <Label size='sm' htmlFor={`${id}-budget`}>Monthly budget, USD</Label>
          <NumberInput id={`${id}-budget`} label='Monthly budget' min={100} max={BUDGET_LIMIT} step={1000} value={budget} onChangeValue={setBudget} invalid={invalid} describedBy={`${id}-budget-hint`} />
          <HelperText id={`${id}-budget-hint`} size='sm' invalid={invalid}>{invalid ? 'Between $100 and $100,000,000.' : `Forecast is ${amount(billing.forecast)}.`}</HelperText>
        </div>
        <div className='cloudConsoleField'>
          <div className='cloudConsoleSpread'>
            <Label size='sm' id={`${id}-threshold`}>Alert at</Label>
            <Text textStyle='label-sm' className='cloudConsoleNumeric'>{threshold}% · {Number.isNaN(budget) ? '—' : amount((budget * threshold) / 100)}</Text>
          </div>
          <Slider size='sm' min={50} max={100} step={5} value={threshold} onChangeValue={(value) => setThreshold(value as number)}>
            <SliderTrack><SliderRange /></SliderTrack>
            <SliderThumb>
              <SliderThumbInput aria-labelledby={`${id}-threshold`} aria-valuetext={`${threshold}% of budget`} />
              <SliderThumbIndicator />
            </SliderThumb>
          </Slider>
        </div>
        {failure && (
          <Alert variant='error' role='alert' className='cloudConsoleFieldWide'>
            <AlertIcon><CircleAlertIcon /></AlertIcon>
            <AlertContent>
              <Text>Budget not saved</Text>
              <Text textStyle='body-sm'>{failure}</Text>
            </AlertContent>
          </Alert>
        )}
        <div className='cloudConsoleActions cloudConsoleFieldWide'>
          <Button variant='primary' appearance='ghost' type='submit' size='sm' disabled={pending || invalid || !dirty}>{pending ? 'Saving…' : failure ? 'Try again' : 'Save budget'}</Button>
        </div>
      </form>
    </Card>
  );
}

function BillingSkeleton() {
  return (
    <div className='cloudConsoleBilling' aria-busy='true'>
      <div className='cloudConsoleBillingKpis'>
        {['Month to date', 'Forecast', 'Budget'].map((label) => (
          <Card key={label} size='sm' className='cloudConsoleCard'>
            <Text textStyle='caption' className='cloudConsoleMuted'>{label}</Text>
            <Text textStyle='title'><Skeleton>$000,000</Skeleton></Text>
            <Text textStyle='caption'><Skeleton>Updated every hour</Skeleton></Text>
          </Card>
        ))}
      </div>
      <div className='cloudConsoleBillingGrid'>
        <Skeleton className='cloudConsoleBlockSkeleton cloudConsoleTrendCard' />
        <Skeleton className='cloudConsoleBlockSkeleton' />
        <Skeleton className='cloudConsoleBlockSkeleton' />
      </div>
    </div>
  );
}

export function BillingPage() {
  const { state, retry, update } = useResource('billing');
  const clusters = useClusters();

  return (
    <div className='cloudConsolePage'>
      <PageHeader title='Usage & billing' description='Costs update hourly. Invoices are issued on the 1st.' />
      {state.status === 'error' && <ErrorState title='Usage could not be loaded' message={state.message} onRetry={retry} />}
      {state.status === 'loading' && <BillingSkeleton />}
      {state.status === 'ready' && (
        <div className='cloudConsoleBilling'>
          <Summary billing={state.data} />
          <div className='cloudConsoleBillingGrid'>
            <Trend billing={state.data} />
            <Services billing={state.data} />
            <ClusterCosts clusters={clusters} />
            <BudgetForm billing={state.data} onSaved={update} />
          </div>
        </div>
      )}
    </div>
  );
}
