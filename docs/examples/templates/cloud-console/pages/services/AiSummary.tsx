import { useId, useState, type CSSProperties, type FormEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Badge,
  Button,
  Card,
  Heading,
  HelperText,
  Icon,
  Label,
  Meter,
  MeterStack,
  MeterStackSegment,
  MeterTrack,
  Skeleton,
  Text,
  TextArea,
} from '@vega-ui/react';
import { CircleAlertIcon, CpuIcon } from '@vega-ui/icons';
import { wave } from '../../data';
import { endpointLive, gpuHoursToday, gpuTypes, type AiData, type GpuType } from '../../ai';
import { useConsole } from '../../lib/context';
import { useLive } from '../../lib/store';
import { compactCount, compactMoney, count, money, percent } from '../../format';
import { history, Sparkline } from '../../parts/charts';
import { CardHeader, CloseButton } from '../../parts/common';
import { NumberInput } from '../../parts/fields';
import { ResponsiveDialog } from '../../parts/ResponsiveDialog';

const spendColors = ['blue', 'purple', 'orange', 'gray'];

function GpuCard({ gpu, tick, empty }: { gpu: GpuType, tick: number, empty: boolean }) {
  const titleId = useId();
  const total = gpu.capacity.reduce((sum, item) => sum + item.total, 0);

  return (
    <Card size='sm' aria-labelledby={titleId} className='cloudConsoleCard cloudConsoleGpuCard'>
      <div className='cloudConsoleSpread'>
        <span className='cloudConsoleRow cloudConsoleShrink'>
          <span className='cloudConsoleMarker cloudConsoleTypeMarker' aria-hidden='true'><Icon size='xs'><CpuIcon /></Icon></span>
          <Heading id={titleId} as='h2' textStyle='label' className='cloudConsoleTruncate'>{gpu.name}</Heading>
        </span>
        <Badge variant='success'>Reserved −{percent.format(gpu.reservedDiscount)}</Badge>
      </div>
      <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>${gpu.price.toFixed(2)}/GPU-hour on demand · {gpu.fabric}</Text>
      <ul className='cloudConsoleCapacityList'>
        {gpu.capacity.map((region, index) => {
          const used = empty ? 0 : Math.min(region.total, Math.round(region.used + (wave(gpu.id.length * 17 + index, tick, 0.5, 0.4) - 0.5) * region.total * 0.04));
          const free = region.total - used;
          return (
            <li key={region.region}>
              <Text textStyle='caption' className='cloudConsoleNumeric'>{region.region}</Text>
              <Meter size='sm' value={used} max={Math.max(1, region.total)} aria-label={`${gpu.name} in use in ${region.region}`} aria-valuetext={`${used} of ${region.total} in use`} className='cloudConsoleCapacityMeter' data-health={region.total === 0 ? 'offline' : free / region.total < 0.1 ? 'critical' : free / region.total < 0.25 ? 'warning' : 'healthy'}>
                <MeterTrack />
              </Meter>
              <Text textStyle='caption' className='cloudConsoleNumeric cloudConsoleMuted cloudConsoleNoWrap'>{region.total === 0 ? 'Not offered' : `${count.format(free)} free`}</Text>
            </li>
          );
        })}
      </ul>
      <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>{count.format(total)} GPUs across {gpu.capacity.filter((item) => item.total > 0).length} regions</Text>
    </Card>
  );
}

function QuotaDialog({ open, onChangeOpen, quota }: { open: boolean, onChangeOpen(open: boolean): void, quota: number }) {
  const { ai, notify } = useConsole();
  const id = useId();
  const [amount, setAmount] = useState(Math.round((quota * 2) / 1e9));
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');
  const reasonInvalid = reason.trim().length < 20;
  const amountInvalid = Number.isNaN(amount) || amount * 1e9 <= quota;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (reasonInvalid || amountInvalid) return;
    setPending(true);
    setFailure('');
    try {
      await ai.requestQuota(amount * 1e9);
      setPending(false);
      onChangeOpen(false);
      notify({ tone: 'success', title: 'Quota request sent', description: 'Most requests are answered within one business day.' });
    } catch (error) {
      setPending(false);
      setFailure(error instanceof Error ? error.message : 'The request was not sent.');
    }
  };

  return (
    <ResponsiveDialog open={open} onChangeOpen={onChangeOpen} aria-labelledby={`${id}-title`}>
      <form noValidate onSubmit={submit}>
        <div className='cloudConsoleDialogHeader'>
          <Heading id={`${id}-title`} as='h2' textStyle='title'>Request more tokens</Heading>
          <CloseButton type='button' onClick={() => onChangeOpen(false)} />
        </div>
        <div className='cloudConsoleDialogBody'>
          <div className='cloudConsoleField'>
            <Label size='sm' htmlFor={`${id}-amount`}>Monthly quota, billion tokens</Label>
            <NumberInput id={`${id}-amount`} label='Monthly quota' min={1} max={1000} value={amount} invalid={submitted && amountInvalid} describedBy={`${id}-amount-hint`} onChangeValue={setAmount} />
            <HelperText id={`${id}-amount-hint`} size='sm' invalid={submitted && amountInvalid}>{submitted && amountInvalid ? `Ask for more than the current ${compactCount.format(quota)}.` : `Current quota: ${compactCount.format(quota)} tokens.`}</HelperText>
          </div>
          <div className='cloudConsoleField'>
            <Label size='sm' htmlFor={`${id}-reason`}>What is it for?</Label>
            <TextArea id={`${id}-reason`} size='sm' rows={3} value={reason} placeholder='Launching batch summarization for the support archive' aria-invalid={(submitted && reasonInvalid) || undefined} aria-describedby={`${id}-reason-hint`} onChange={(event) => setReason(event.target.value)} />
            <HelperText id={`${id}-reason-hint`} size='sm' invalid={submitted && reasonInvalid}>{submitted && reasonInvalid ? 'A sentence or two (at least 20 characters) helps us approve it faster.' : 'Shared with the capacity team only.'}</HelperText>
          </div>
          {failure && (
            <Alert variant='error' role='alert'>
              <AlertIcon><CircleAlertIcon /></AlertIcon>
              <AlertContent>
                <Text>Not sent</Text>
                <Text textStyle='body-sm'>{failure}</Text>
              </AlertContent>
            </Alert>
          )}
        </div>
        <div className='cloudConsoleDialogFooter'>
          <Button type='button' size='sm' variant='secondary' appearance='ghost' onClick={() => onChangeOpen(false)}>Cancel</Button>
          <Button type='submit' size='sm' disabled={pending}>{pending ? 'Sending…' : failure ? 'Try again' : 'Send request'}</Button>
        </div>
      </form>
    </ResponsiveDialog>
  );
}

function UsageStrip({ data, tick }: { data: AiData | null, tick: number }) {
  const tokensId = useId();
  const spendId = useId();
  const hoursId = useId();
  const [quotaOpen, setQuotaOpen] = useState(false);
  const [round, setRound] = useState(0);
  const total = data === null ? 0 : data.spend.reduce((sum, item) => sum + item.amount, 0);
  const share = data === null ? 0 : data.tokensUsed / data.tokenQuota;
  const empty = data !== null && data.endpoints.length === 0 && data.jobs.length === 0;
  const hours = empty ? history(1, 0, 0, 0).map(() => 0) : history(911, tick, 0.6, 0.15);

  return (
    <div className='cloudConsoleAiUsage'>
      <Card size='sm' aria-labelledby={tokensId} className='cloudConsoleCard'>
        <CardHeader id={tokensId} title='Tokens this month' />
        {data === null ? <Text textStyle='label-lg'><Skeleton>1.3B of 2B</Skeleton></Text> : <Text textStyle='label-lg' className='cloudConsoleNumeric cloudConsoleBreak'>{count.format(data.tokensUsed)} <span className='cloudConsoleMuted'>of {compactCount.format(data.tokenQuota)}</span></Text>}
        <Meter size='sm' value={Math.min(1, share) * 100} aria-labelledby={tokensId} aria-valuetext={`${percent.format(share)} of quota`} data-health={share > 0.9 ? 'critical' : share > 0.75 ? 'warning' : 'healthy'} className='cloudConsoleCapacityMeter'>
          <MeterTrack />
        </Meter>
        <div className='cloudConsoleSpread'>
          <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>{percent.format(share)} used · resets Jan 1</Text>
          <Button size='sm' variant='secondary' appearance='ghost' disabled={data === null} onClick={() => { setRound(round + 1); setQuotaOpen(true); }}>Request increase</Button>
        </div>
      </Card>
      <Card size='sm' aria-labelledby={spendId} className='cloudConsoleCard'>
        <CardHeader id={spendId} title='Spend by product' description={data === null ? 'Loading…' : `${money.format(total)} this month`} />
        <MeterStack size='sm' max={Math.max(1, total)} aria-labelledby={spendId}>
          {(data?.spend ?? []).map((item, index) => (
            <MeterStackSegment key={item.id} value={item.amount} aria-label={item.label} aria-valuetext={money.format(item.amount)} style={{ '--meter-stack-segment-color': `var(--color-${spendColors[index]}-500)` } as CSSProperties} />
          ))}
        </MeterStack>
        <ul className='cloudConsoleSpendLegend'>
          {(data?.spend ?? []).map((item, index) => (
            <li key={item.id}>
              <span className='cloudConsoleCostSwatch' style={{ background: `var(--color-${spendColors[index]}-500)` }} aria-hidden='true' />
              <Text textStyle='caption' className='cloudConsoleTruncate'>{item.label}</Text>
              <Text textStyle='caption' className='cloudConsoleNumeric cloudConsoleMuted'>{compactMoney.format(item.amount)}</Text>
            </li>
          ))}
        </ul>
      </Card>
      <Card size='sm' aria-labelledby={hoursId} className='cloudConsoleCard'>
        <CardHeader id={hoursId} title='GPU-hours today' />
        <Text textStyle='label-lg' className='cloudConsoleNumeric cloudConsoleLiveValue'>{empty || data === null ? '0' : count.format(gpuHoursToday(tick))}</Text>
        <Sparkline series={[hours]} tick={tick} label='GPU-hours per minute, last hour' className='cloudConsoleTileSpark' />
      </Card>
      {data !== null && <QuotaDialog key={round} open={quotaOpen} onChangeOpen={setQuotaOpen} quota={data.tokenQuota} />}
    </div>
  );
}

function Headline({ data, tick }: { data: AiData | null, tick: number }) {
  if (data === null) {
    return (
      <div className='cloudConsoleHeadline'>
        {['models running', 'tokens per second', 'spent today'].map((label) => (
          <div key={label} className='cloudConsoleHeadlineItem'>
            <Text textStyle='title-lg' className='cloudConsoleHeadlineValue'><Skeleton>000</Skeleton></Text>
            <Text textStyle='body-sm' className='cloudConsoleMuted'>{label}</Text>
          </div>
        ))}
      </div>
    );
  }

  const running = data.endpoints.filter((endpoint) => endpoint.status === 'live' || endpoint.status === 'scaling');
  const tokens = running.reduce((sum, endpoint) => sum + endpointLive(endpoint, tick).tokens, 0);
  const today = running.reduce((sum, endpoint) => sum + endpointLive(endpoint, tick).cost, 0) * 9 + data.jobs.filter((job) => job.status === 'running').length * 11;
  const items = [
    { value: count.format(running.length), label: running.length === 1 ? 'model running' : 'models running' },
    { value: count.format(tokens), label: 'tokens per second' },
    { value: money.format(today), label: 'spent today' },
  ];

  return (
    <div className='cloudConsoleHeadline'>
      {items.map((item) => (
        <div key={item.label} className='cloudConsoleHeadlineItem'>
          <Text textStyle='title-lg' className='cloudConsoleHeadlineValue cloudConsoleNumeric'>{item.value}</Text>
          <Text textStyle='body-sm' className='cloudConsoleMuted'>{item.label}</Text>
        </div>
      ))}
    </div>
  );
}

export function AiSummary({ data }: { data: AiData | null }) {
  const { tick } = useLive();
  const empty = data !== null && data.endpoints.length === 0 && data.jobs.length === 0;

  return (
    <section className='cloudConsoleAiSummary' aria-label='AI summary'>
      <Headline data={data} tick={tick} />
      <div className='cloudConsoleGpuStrip'>
        {(data?.gpus ?? gpuTypes).map((gpu) => (data === null
          ? <Skeleton key={gpu.id} className='cloudConsoleGpuSkeleton' />
          : <GpuCard key={gpu.id} gpu={gpu} tick={tick} empty={empty} />))}
      </div>
      <UsageStrip data={data} tick={tick} />
    </section>
  );
}
