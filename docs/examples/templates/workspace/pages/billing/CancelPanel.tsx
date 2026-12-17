import { useId, useState, type FormEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Button,
  Fieldset,
  FieldsetLegend,
  Heading,
  HelperText,
  Label,
  Radio,
  Text,
  TextArea,
} from '@vega-ui/react';
import { CircleAlertIcon } from '@vega-ui/icons';
import type { Billing } from '../../data';
import { useWorkspace } from '../../lib/context';
import { formatDate } from '../../lib/format';
import { CloseButton, Panel } from '../../parts/common';
import { ResponsiveDialog, ResponsiveDialogClose, ResponsiveDialogContent } from '../../parts/ResponsiveDialog';

const reasons = [
  { value: 'price', label: 'It costs too much' },
  { value: 'features', label: 'It is missing features we need' },
  { value: 'switching', label: 'We are switching to another tool' },
  { value: 'usage', label: 'We do not use it enough' },
  { value: 'other', label: 'Something else' },
];

interface CancelFormProps {
  billing: Billing
  onCancelled(billing: Billing): void
}

function CancelForm({ billing, onCancelled }: CancelFormProps) {
  const { api } = useWorkspace();
  const id = useId();
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [missing, setMissing] = useState(false);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (reason === '') {
      setMissing(true);
      return;
    }

    setPending(true);
    setFailure('');
    try {
      onCancelled(await api.cancelSubscription());
    } catch (error) {
      setPending(false);
      setFailure(error instanceof Error ? error.message : 'The subscription was not cancelled.');
    }
  };

  return (
    <form noValidate onSubmit={submit} className='workspaceForm'>
      <Text textStyle='body-sm' className='workspaceMuted'>
        Your workspace stays on the current plan until {formatDate(billing.renewsAt)}, then moves to read-only. You can resume any time before that.
      </Text>
      {failure && (
        <Alert variant='error' role='alert'>
          <AlertIcon><CircleAlertIcon /></AlertIcon>
          <AlertContent>
            <Text>Subscription not cancelled</Text>
            <Text textStyle='body-sm'>{failure}</Text>
          </AlertContent>
        </Alert>
      )}
      <Fieldset aria-describedby={missing ? `${id}-missing` : undefined}>
        <FieldsetLegend className='workspaceLegend'>Why are you cancelling?</FieldsetLegend>
        <div className='workspaceRadioList'>
          {reasons.map((item) => (
            <div key={item.value} className='workspaceRadioRow'>
              <Radio
                size='sm'
                id={`${id}-${item.value}`}
                name='reason'
                value={item.value}
                checked={reason === item.value}
                aria-invalid={missing || undefined}
                onChange={() => {
                  setReason(item.value);
                  setMissing(false);
                }}
              />
              <label htmlFor={`${id}-${item.value}`}><Text textStyle='body-sm'>{item.label}</Text></label>
            </div>
          ))}
        </div>
        {missing && <HelperText id={`${id}-missing`} invalid className='workspaceHelperGap'>Choose a reason, it helps us improve.</HelperText>}
      </Fieldset>
      <div className='workspaceField'>
        <Label size='sm' htmlFor={`${id}-details`}>Anything we could do better? (optional)</Label>
        <TextArea id={`${id}-details`} size='sm' rows={2} value={details} onChange={(event) => setDetails(event.currentTarget.value)} />
      </div>
      <div className='workspaceDialogFooter'>
        <ResponsiveDialogClose asChild>
          <Button type='button' size='sm' variant='secondary' appearance='ghost'>Keep my plan</Button>
        </ResponsiveDialogClose>
        <Button type='submit' size='sm' variant='secondary' appearance='ghost' className='workspaceDangerText' disabled={pending}>{pending ? 'Cancelling…' : 'Cancel subscription'}</Button>
      </div>
    </form>
  );
}

interface CancelPanelProps {
  billing: Billing
  onChanged(billing: Billing): void
}

export function CancelPanel({ billing, onChanged }: CancelPanelProps) {
  const { api, notify } = useWorkspace();
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [resuming, setResuming] = useState(false);

  const cancelled = (next: Billing) => {
    setOpen(false);
    onChanged(next);
    notify({ tone: 'info', title: 'Subscription cancelled', description: `Everything keeps working until ${formatDate(billing.renewsAt)}.`, action: { label: 'Undo', onAction: resume } });
  };

  const resume = async () => {
    setResuming(true);
    onChanged(await api.resumeSubscription());
    setResuming(false);
    notify({ tone: 'success', title: 'Subscription resumed', description: 'Nothing changes for your team.' });
  };

  if (billing.endsAt) {
    return (
      <Panel
        title='Subscription cancelled'
        description={`The workspace becomes read-only on ${formatDate(billing.endsAt)}. Resume to keep everything as it is.`}
        actions={<Button size='sm' disabled={resuming} onClick={resume}>{resuming ? 'Resuming…' : 'Resume subscription'}</Button>}
      />
    );
  }

  return (
    <Panel
      title='Cancel subscription'
      description='Stop renewing at the end of the current period. Your data stays available to export.'
      actions={<Button size='sm' variant='secondary' appearance='ghost' className='workspaceDangerText' onClick={() => setOpen(true)}>Cancel subscription…</Button>}
    >
      <ResponsiveDialog open={open} onChangeOpen={setOpen}>
        <ResponsiveDialogContent aria-labelledby={titleId} className='workspaceDialog'>
          <div className='workspaceDialogHeader'>
            <Heading id={titleId} as='h2' textStyle='title'>Cancel subscription?</Heading>
            <ResponsiveDialogClose asChild>
              <CloseButton />
            </ResponsiveDialogClose>
          </div>
          {open && <CancelForm billing={billing} onCancelled={cancelled} />}
        </ResponsiveDialogContent>
      </ResponsiveDialog>
    </Panel>
  );
}
