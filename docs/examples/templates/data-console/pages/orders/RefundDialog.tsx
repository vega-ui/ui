import { useId, useRef, useState, type FormEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Button,
  Heading,
  HelperText,
  Icon,
  Label,
  NumberField,
  NumberFieldInput,
  Spinner,
  Text,
  TextArea,
} from '@vega-ui/react';
import { CircleAlertIcon, Undo2Icon } from '@vega-ui/icons';
import type { Api, Order } from '../../data';
import { money, numberSeparators } from '../../format';
import { CloseButton } from '../../parts/CloseButton';
import type { Notices } from '../../parts/notices';
import { ResponsiveDialog, ResponsiveDialogClose, ResponsiveDialogContent, ResponsiveDialogTrigger } from '../../parts/ResponsiveDialog';

interface RefundDialogProps {
  order: Order
  api: Api
  notices: Notices
  container: HTMLElement | null
  compact: boolean
  onRefunded(orderId: string, amount: number): void
}

const round = (value: number) => Math.round(value * 100) / 100;

export function RefundDialog({ order, api, notices, container, compact, onRefunded }: RefundDialogProps) {
  const titleId = useId();
  const amountId = useId();
  const reasonId = useId();
  const amountHintId = useId();
  const reasonHintId = useId();
  const remaining = round(order.total - order.refunded);
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(remaining);
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState('');
  const attempts = useRef(0);

  const amountInvalid = Number.isNaN(amount) || amount <= 0 || amount > remaining;
  const reasonInvalid = reason.trim() === '';
  const showAmountError = submitted && amountInvalid;
  const showReasonError = submitted && reasonInvalid;

  const changeOpen = (next: boolean) => {
    if (sending) return;

    setOpen(next);
    if (!next) return;

    setAmount(remaining);
    setReason('');
    setSubmitted(false);
    setFailure('');
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (amountInvalid || reasonInvalid) return;

    const attempt = attempts.current;
    attempts.current += 1;
    setSending(true);
    setFailure('');

    api.refundOrder(amount, attempt).then(
      () => {
        setSending(false);
        setOpen(false);
        onRefunded(order.id, amount);
        notices.add({ title: `Refunded ${money.format(amount)}`, description: `Order #${order.number} · ${order.customer}`, tone: 'success' }, { timeout: 5000 });
      },
      (error: Error) => {
        setSending(false);
        setFailure(error.message);
      },
    );
  };

  let amountHint = `Up to ${money.format(remaining)}.`;
  if (showAmountError) amountHint = `Enter an amount from $0.01 to ${money.format(remaining)}.`;

  return (
    <ResponsiveDialog compact={compact} open={open} onChangeOpen={changeOpen}>
      <ResponsiveDialogTrigger asChild>
        <Button size='sm' variant='secondary' appearance='ghost' className='dataConsoleDangerText' disabled={remaining <= 0 || order.status === 'pending' || order.status === 'cancelled'}>
          <Icon size='sm'><Undo2Icon /></Icon>
          Refund
        </Button>
      </ResponsiveDialogTrigger>
      <ResponsiveDialogContent container={container} aria-labelledby={titleId} className='dataConsoleDialog'>
        <div className='dataConsoleDialogHeader'>
          <div className='dataConsoleCardTitle'>
            <Heading id={titleId} as='h2' textStyle='title-sm'>Refund order #{order.number}</Heading>
            <Text textStyle='body-sm' className='dataConsoleMuted dataConsoleWrap'>{order.customer} · paid {money.format(order.total)}</Text>
          </div>
          <ResponsiveDialogClose asChild>
            <CloseButton label='Close' disabled={sending} />
          </ResponsiveDialogClose>
        </div>
        <form onSubmit={submit} noValidate className='dataConsoleDialogForm'>
          {failure !== '' && (
            <Alert variant='error' role='alert'>
              <AlertIcon><CircleAlertIcon /></AlertIcon>
              <AlertContent>
                <Text>Refund not sent</Text>
                <Text textStyle='body-sm'>{failure}</Text>
              </AlertContent>
            </Alert>
          )}
          <div className='dataConsoleField'>
            <Label htmlFor={amountId} size='sm'>Amount, USD</Label>
            <NumberField
              size='sm'
              min={0}
              max={remaining}
              step={1}
              minimumFractionDigits={2}
              decimalSeparator={numberSeparators.decimal}
              groupSeparator={numberSeparators.group}
              changeOnWheel={false}
              value={amount}
              onChangeValue={setAmount}
              disabled={sending}
            >
              <NumberFieldInput id={amountId} aria-invalid={showAmountError || undefined} aria-describedby={amountHintId} />
            </NumberField>
            <HelperText id={amountHintId} size='sm' invalid={showAmountError} className='dataConsoleNumeric'>{amountHint}</HelperText>
          </div>
          <div className='dataConsoleField'>
            <Label htmlFor={reasonId} size='sm'>Reason</Label>
            <TextArea
              id={reasonId}
              size='sm'
              rows={3}
              placeholder='Damaged in transit, customer request…'
              value={reason}
              aria-invalid={showReasonError || undefined}
              aria-describedby={reasonHintId}
              disabled={sending}
              onChange={(event) => setReason(event.currentTarget.value)}
            />
            <HelperText id={reasonHintId} size='sm' invalid={showReasonError}>
              {showReasonError ? 'Tell the customer why the money is returned.' : 'Shown on the receipt the customer gets.'}
            </HelperText>
          </div>
          <div className='dataConsoleActions'>
            <ResponsiveDialogClose asChild>
              <Button size='sm' variant='secondary' appearance='ghost' disabled={sending}>Cancel</Button>
            </ResponsiveDialogClose>
            <Button size='sm' type='submit' disabled={sending}>
              {sending && <Spinner size={2} aria-hidden='true' />}
              {sending ? 'Refunding…' : `Refund ${Number.isNaN(amount) ? '' : money.format(amount)}`}
            </Button>
          </div>
        </form>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
