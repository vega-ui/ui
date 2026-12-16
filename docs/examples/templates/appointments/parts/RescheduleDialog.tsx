import { useId, useState } from 'react';
import { Alert, AlertContent, AlertIcon, Button, Heading, Skeleton, Text } from '@vega-ui/react';
import { CircleAlertIcon } from '@vega-ui/icons';
import { STUDIO_ZONE } from '../data';
import { formatLongDay, formatTime, getToday, getWeekday } from '../dates';
import { useRequest } from '../hooks/useRequest';
import { useApp } from './app';
import { CloseButton } from './CloseButton';
import { ResponsiveDialog, ResponsiveDialogClose, ResponsiveDialogContent } from './ResponsiveDialog';
import { LoadError } from './LoadError';
import { SlotPicker, toSlotOptions } from './SlotPicker';
import { WeekStrip } from './WeekStrip';

interface RescheduleTarget {
  serviceId: string
  specialistId: string
  date: string
  time: string
  summary: string
}

interface RescheduleFormProps {
  target: RescheduleTarget
  titleId: string
  onConfirm: (date: string, time: string) => Promise<void>
}

const isClosed = (date: string) => date < getToday() || getWeekday(date) === 6;

function SlotsSkeleton() {
  return (
    <div className='appointmentsSlotSkeleton' aria-hidden='true'>
      {Array.from({ length: 8 }, (_, index) => <Skeleton key={index} className='appointmentsSlotSkeletonItem' />)}
    </div>
  );
}

function RescheduleForm({ target, titleId, onConfirm }: RescheduleFormProps) {
  const { api, compact } = useApp();
  const [date, setDate] = useState(target.date < getToday() ? getToday() : target.date);
  const [time, setTime] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const slots = useRequest(() => api.getSlots(target.serviceId, target.specialistId, date), `reschedule:${date}`);
  const options = toSlotOptions(slots.data ?? [], date, STUDIO_ZONE).map((option) => (option.value === target.time && date === target.date ? { ...option, free: false } : option));
  const firstFree = options.find((option) => option.free)?.value ?? '';
  const chosen = compact && time === '' ? firstFree : time;

  const changeDate = (next: string) => {
    setDate(next);
    setTime('');
    setError('');
  };

  const confirm = async () => {
    setSaving(true);
    setError('');
    try {
      await onConfirm(date, chosen);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Something went wrong.');
      setSaving(false);
    }
  };

  return (
    <>
      <div className='appointmentsDialogHeader'>
        <div className='appointmentsStack'>
          <Heading id={titleId} as='h2' textStyle='title'>Reschedule</Heading>
          <Text textStyle='body-sm' className='appointmentsMuted'>{target.summary} · now {formatLongDay(target.date)}, {formatTime(target.time)}</Text>
        </div>
        <ResponsiveDialogClose asChild>
          <CloseButton aria-label='Close' />
        </ResponsiveDialogClose>
      </div>
      <div className='appointmentsDialogBody'>
        <WeekStrip label='New day' value={date} onChangeValue={changeDate} min={getToday()} isDisabled={isClosed} />
        <div className='appointmentsStack' aria-busy={slots.status === 'loading'}>
          <Text textStyle='label' className='appointmentsMuted'>{formatLongDay(date)}</Text>
          {slots.status === 'loading' && <SlotsSkeleton />}
          {slots.status === 'error' && <LoadError title='Free times didn’t load' message={slots.error} onRetry={slots.retry} />}
          {slots.status === 'ready' && firstFree === '' && <Text textStyle='body-sm' className='appointmentsMuted'>No free times on this day. Try the next one.</Text>}
          {slots.status === 'ready' && firstFree !== '' && <SlotPicker options={options} value={chosen} onChangeValue={setTime} wheel={compact} label='New time' />}
        </div>
        {error !== '' && (
          <Alert variant='error'>
            <AlertIcon><CircleAlertIcon /></AlertIcon>
            <AlertContent>
              <Text>Not rescheduled</Text>
              <Text textStyle='body-sm'>{error} Try again.</Text>
            </AlertContent>
          </Alert>
        )}
      </div>
      <div className='appointmentsDialogFooter'>
        <ResponsiveDialogClose asChild>
          <Button size='sm' variant='secondary' appearance='ghost'>Keep current time</Button>
        </ResponsiveDialogClose>
        <Button size='sm' disabled={chosen === '' || saving} onClick={confirm}>{saving ? 'Saving…' : 'Move booking'}</Button>
      </div>
    </>
  );
}

interface RescheduleDialogProps {
  target: RescheduleTarget | null
  onClose: () => void
  onClosed?: () => void
  onConfirm: (date: string, time: string) => Promise<void>
}

export function RescheduleDialog({ target, onClose, onClosed, onConfirm }: RescheduleDialogProps) {
  const titleId = useId();

  return (
    <ResponsiveDialog open={target !== null} onChangeOpen={(open) => {
      if (!open) onClose();
    }}>
      <ResponsiveDialogContent aria-labelledby={titleId} className='appointmentsDialog' onClose={onClosed}>
        {target !== null && <RescheduleForm target={target} titleId={titleId} onConfirm={onConfirm} />}
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
