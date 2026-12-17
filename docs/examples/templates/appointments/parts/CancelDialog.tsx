import { useId, useState } from 'react';
import { Alert, AlertContent, AlertIcon, Button, Fieldset, FieldsetLegend, Heading, Label, Radio, Text, TextArea } from '@vega-ui/react';
import { CircleAlertIcon } from '@vega-ui/icons';
import { CloseButton } from './CloseButton';
import { ResponsiveDialog, ResponsiveDialogClose, ResponsiveDialogContent } from './ResponsiveDialog';

const cancelReasons = ['Something came up', 'Booked by mistake', 'Found a better time', 'Other'];

interface CancelTarget {
  summary: string
  audience: 'client' | 'specialist'
}

interface CancelFormProps {
  target: CancelTarget
  titleId: string
  onConfirm: (reason: string) => Promise<void>
}

function CancelForm({ target, titleId, onConfirm }: CancelFormProps) {
  const id = useId();
  const [reason, setReason] = useState(cancelReasons[0]);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const confirm = async () => {
    setSaving(true);
    setError('');
    try {
      await onConfirm(note.trim() === '' ? reason : `${reason}: ${note.trim()}`);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Something went wrong.');
      setSaving(false);
    }
  };

  return (
    <>
      <div className='appointmentsDialogHeader'>
        <div className='appointmentsStack'>
          <Heading id={titleId} as='h2' textStyle='title'>Cancel this booking?</Heading>
          <Text textStyle='body-sm' className='appointmentsMuted'>{target.summary}</Text>
        </div>
        <ResponsiveDialogClose asChild>
          <CloseButton aria-label='Close' />
        </ResponsiveDialogClose>
      </div>
      <div className='appointmentsDialogBody'>
        <Fieldset className='appointmentsFieldset'>
          <FieldsetLegend>Reason</FieldsetLegend>
          <div role='radiogroup' aria-label='Reason' className='appointmentsRadios'>
            {cancelReasons.map((item) => (
              <label key={item} className='appointmentsRadio'>
                <Radio size='sm' name={`${id}-reason`} value={item} checked={reason === item} onChange={() => setReason(item)} />
                <Text textStyle='body'>{item}</Text>
              </label>
            ))}
          </div>
        </Fieldset>
        <div className='appointmentsField'>
          <Label htmlFor={`${id}-note`}>{target.audience === 'client' ? 'Message to your specialist' : 'Message to the client'}</Label>
          <TextArea id={`${id}-note`} size='sm' rows={3} value={note} onChange={(event) => setNote(event.currentTarget.value)} placeholder='Optional' className='appointmentsTextArea' />
        </div>
        {error !== '' && (
          <Alert variant='error'>
            <AlertIcon><CircleAlertIcon /></AlertIcon>
            <AlertContent>
              <Text>Still booked</Text>
              <Text textStyle='body-sm'>{error} Try again.</Text>
            </AlertContent>
          </Alert>
        )}
      </div>
      <div className='appointmentsDialogFooter'>
        <ResponsiveDialogClose asChild>
          <Button size='sm' variant='secondary' appearance='ghost'>Keep booking</Button>
        </ResponsiveDialogClose>
        <Button size='sm' className='appointmentsDestructive' disabled={saving} onClick={confirm}>{saving ? 'Cancelling…' : 'Cancel booking'}</Button>
      </div>
    </>
  );
}

interface CancelDialogProps {
  target: CancelTarget | null
  onClose: () => void
  onClosed?: () => void
  onConfirm: (reason: string) => Promise<void>
}

export function CancelDialog({ target, onClose, onClosed, onConfirm }: CancelDialogProps) {
  const titleId = useId();

  return (
    <ResponsiveDialog open={target !== null} onChangeOpen={(open) => {
      if (!open) onClose();
    }}>
      <ResponsiveDialogContent aria-labelledby={titleId} className='appointmentsDialog' onClose={onClosed}>
        {target !== null && <CancelForm target={target} titleId={titleId} onConfirm={onConfirm} />}
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
