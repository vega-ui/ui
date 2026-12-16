import { useId, useRef, useState, type ReactNode } from 'react';
import {
  Button,
  Icon,
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  SegmentedControlItemInput,
  Text,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@vega-ui/react';
import { ChevronLeftIcon, ChevronRightIcon } from '@vega-ui/icons';
import type { Appointment } from '../data';
import { addDays, formatLongDay, formatTime, formatWeekRange, getToday, startOfWeek } from '../dates';
import type { RequestState } from '../hooks/useRequest';
import { useApp } from '../parts/app';
import { CancelDialog } from '../parts/CancelDialog';
import { LoadError } from '../parts/LoadError';
import { RescheduleDialog } from '../parts/RescheduleDialog';
import { MonthJump } from './MonthJump';
import { ScheduleRail } from './ScheduleRail';
import { WeekGrid } from './WeekGrid';

type View = 'week' | 'day';

interface SchedulePageProps {
  request: RequestState<Appointment[]>
  appointments: Appointment[]
  onCommit: (appointment: Appointment, next: Appointment | null, success: string) => Promise<void>
  onOpenHours: () => void
}

const timeKey = (appointment: Appointment) => `${appointment.date} ${appointment.start}`;

function NavButton({ label, onClick, children }: { label: string, onClick: () => void, children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button square size='sm' variant='secondary' appearance='ghost' aria-label={label} onClick={onClick}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <Text textStyle='body-sm'>{label}</Text>
      </TooltipContent>
    </Tooltip>
  );
}

export function SchedulePage({ request, appointments, onCommit, onOpenHours }: SchedulePageProps) {
  const id = useId();
  const { api, notices, root } = useApp();
  const today = getToday();
  const [view, setView] = useState<View>('week');
  const [anchor, setAnchor] = useState(today);
  const [rescheduling, setRescheduling] = useState<Appointment | null>(null);
  const [cancelling, setCancelling] = useState<Appointment | null>(null);
  const opener = useRef<Appointment | null>(null);
  const weekStart = startOfWeek(anchor);
  const days = view === 'week' ? Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)) : [anchor];
  const visible = appointments.filter((appointment) => days.includes(appointment.date));
  const step = view === 'week' ? 7 : 1;
  const title = view === 'week' ? formatWeekRange(weekStart) : formatLongDay(anchor);

  const startReschedule = (appointment: Appointment) => {
    opener.current = appointment;
    setRescheduling(appointment);
  };

  const startCancel = (appointment: Appointment) => {
    opener.current = appointment;
    setCancelling(appointment);
  };

  const findBlock = (appointmentId: string) => root?.querySelector<HTMLElement>(`[data-appointment-id="${appointmentId}"]`) ?? null;

  const returnFocus = () => {
    const appointment = opener.current;
    opener.current = null;
    if (appointment === null) return;

    const sameBlock = findBlock(appointment.id);
    if (sameBlock !== null) {
      sameBlock.focus();
      return;
    }

    const sorted = [...visible].sort((first, second) => timeKey(first).localeCompare(timeKey(second)));
    const nearest = sorted.find((item) => timeKey(item) >= timeKey(appointment)) ?? sorted.at(-1);
    if (nearest !== undefined) findBlock(nearest.id)?.focus();
  };

  const markDone = async (appointment: Appointment) => {
    try {
      await onCommit(appointment, { ...appointment, status: 'done' }, `${appointment.client.name} marked as done`);
    } catch (reason) {
      notices.add({
        title: reason instanceof Error ? reason.message : 'Something went wrong.',
        tone: 'error',
        action: { label: 'Retry', onAction: () => markDone(appointment) },
      }, { timeout: 8000 });
    }
  };

  const reschedule = async (date: string, time: string) => {
    if (rescheduling === null) return;
    await onCommit(rescheduling, { ...rescheduling, date, start: time }, `Moved to ${formatLongDay(date)}, ${formatTime(time)}`);
    setRescheduling(null);
  };

  const cancel = async () => {
    if (cancelling === null) return;
    await onCommit(cancelling, null, `${cancelling.client.name} was notified`);
    setCancelling(null);
  };

  return (
    <div className='appointmentsSchedule'>
      <ScheduleRail
        request={request}
        appointments={appointments}
        anchor={anchor}
        onChangeAnchor={setAnchor}
      />
      <div className='appointmentsScheduleMain'>
        <div className='appointmentsToolbar'>
          <div className='appointmentsRow'>
            <Button size='sm' variant='secondary' appearance='ghost' onClick={() => setAnchor(today)}>Today</Button>
            <NavButton label={view === 'week' ? 'Previous week' : 'Previous day'} onClick={() => setAnchor(addDays(anchor, -step))}>
              <Icon className='appointmentsDirectional'><ChevronLeftIcon /></Icon>
            </NavButton>
            <NavButton label={view === 'week' ? 'Next week' : 'Next day'} onClick={() => setAnchor(addDays(anchor, step))}>
              <Icon className='appointmentsDirectional'><ChevronRightIcon /></Icon>
            </NavButton>
            <MonthJump title={title} anchor={anchor} onChangeAnchor={setAnchor} />
          </div>
          <SegmentedControl<View> name={`${id}-view`} size='sm' value={view} onChangeValue={setView} aria-label='Calendar view'>
            <SegmentedControlItem value='day'>
              <SegmentedControlItemInput />
              Day
            </SegmentedControlItem>
            <SegmentedControlItem value='week'>
              <SegmentedControlItemInput />
              Week
            </SegmentedControlItem>
            <SegmentedControlIndicator />
          </SegmentedControl>
        </div>
        {request.status === 'error' && (
          <div className='appointmentsScheduleAlert'>
            <LoadError title='Schedule didn’t load' message={request.error} onRetry={request.retry} />
          </div>
        )}
        <WeekGrid
          days={days}
          appointments={visible}
          status={request.status}
          empty={request.status === 'ready' && appointments.length === 0}
          onOpenHours={onOpenHours}
          onMarkDone={markDone}
          onReschedule={startReschedule}
          onCancel={startCancel}
        />
      </div>
      <RescheduleDialog
        target={rescheduling === null ? null : {
          serviceId: rescheduling.serviceId,
          specialistId: api.owner.id,
          date: rescheduling.date,
          time: rescheduling.start,
          summary: `${rescheduling.serviceName} with ${rescheduling.client.name}`,
        }}
        onClose={() => setRescheduling(null)}
        onClosed={returnFocus}
        onConfirm={reschedule}
      />
      <CancelDialog
        target={cancelling === null ? null : {
          summary: `${cancelling.serviceName} with ${cancelling.client.name}, ${formatLongDay(cancelling.date)} at ${formatTime(cancelling.start)}`,
          audience: 'specialist',
        }}
        onClose={() => setCancelling(null)}
        onClosed={returnFocus}
        onConfirm={cancel}
      />
    </div>
  );
}
