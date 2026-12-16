import { AvatarFallback, AvatarImage, AvatarStack, AvatarStackItem, Skeleton, Text } from '@vega-ui/react';
import type { Appointment } from '../data';
import { addDays, formatDuration, formatTime, getNowMinutes, getToday, startOfWeek, toMinutes, plural } from '../dates';
import type { RequestState } from '../hooks/useRequest';
import { MonthCalendar } from '../parts/MonthCalendar';
import { getInitials } from '../parts/PersonAvatar';

interface ScheduleRailProps {
  request: RequestState<Appointment[]>
  appointments: Appointment[]
  anchor: string
  onChangeAnchor: (date: string) => void
}

const STACK_LIMIT = 5;

function TodayCard({ appointments }: { appointments: Appointment[] }) {
  const today = getToday();
  const todays = appointments.filter((appointment) => appointment.date === today).sort((first, second) => first.start.localeCompare(second.start));
  const now = getNowMinutes();
  const next = todays.find((appointment) => toMinutes(appointment.start) + appointment.duration > now);
  const shown = todays.slice(0, STACK_LIMIT);
  const hidden = todays.length - shown.length;

  if (todays.length === 0) {
    return (
      <div className='appointmentsRailCard'>
        <Text textStyle='label'>Today</Text>
        <Text textStyle='body-sm' className='appointmentsMuted'>No sessions today.</Text>
      </div>
    );
  }

  return (
    <div className='appointmentsRailCard'>
      <div className='appointmentsRailCardHeader'>
        <Text textStyle='label'>Today</Text>
        <Text textStyle='body-sm' className='appointmentsMuted appointmentsNumeric'>{plural(todays.length, 'session', 'sessions')}</Text>
      </div>
      <AvatarStack size='sm' role='group' aria-label='Today’s clients' className='appointmentsRailStack'>
        {shown.map((appointment) => (
          <AvatarStackItem key={appointment.id} role='img' aria-label={appointment.client.name}>
            {appointment.client.avatar && <AvatarImage src={appointment.client.avatar} alt='' />}
            <AvatarFallback>{getInitials(appointment.client.name)}</AvatarFallback>
          </AvatarStackItem>
        ))}
        {hidden > 0 && (
          <AvatarStackItem role='img' aria-label={`${hidden} more`} variant='secondary'>
            <AvatarFallback>+{hidden}</AvatarFallback>
          </AvatarStackItem>
        )}
      </AvatarStack>
      {next !== undefined && (
        <div className='appointmentsStack'>
          <Text textStyle='caption' className='appointmentsMuted'>Next up</Text>
          <Text textStyle='body-sm' className='appointmentsWrap'>
            <span className='appointmentsNumeric'>{formatTime(next.start)}</span> · {next.client.name}
          </Text>
          <Text textStyle='body-sm' className='appointmentsMuted appointmentsWrap'>{next.serviceName}</Text>
        </div>
      )}
      {next === undefined && <Text textStyle='body-sm' className='appointmentsMuted'>All done for today.</Text>}
    </div>
  );
}

function WeekCard({ appointments, anchor }: { appointments: Appointment[], anchor: string }) {
  const weekStart = startOfWeek(anchor);
  const weekEnd = addDays(weekStart, 6);
  const week = appointments.filter((appointment) => appointment.date >= weekStart && appointment.date <= weekEnd);
  const minutes = week.reduce((sum, appointment) => sum + appointment.duration, 0);

  return (
    <div className='appointmentsRailStats'>
      <div className='appointmentsStack'>
        <Text textStyle='title-sm' className='appointmentsNumeric'>{week.length}</Text>
        <Text textStyle='caption' className='appointmentsMuted'>sessions this week</Text>
      </div>
      <div className='appointmentsStack'>
        <Text textStyle='title-sm' className='appointmentsNumeric'>{formatDuration(minutes)}</Text>
        <Text textStyle='caption' className='appointmentsMuted'>booked</Text>
      </div>
    </div>
  );
}

export function ScheduleRail({ request, appointments, anchor, onChangeAnchor }: ScheduleRailProps) {
  const loading = request.status === 'loading';
  const ready = request.status === 'ready';

  return (
    <aside className='appointmentsRail' aria-label='Overview' aria-busy={loading}>
      <MonthCalendar label='Go to day' value={anchor} onChangeValue={onChangeAnchor} className='appointmentsRailCalendar' />
      {loading && (
        <div className='appointmentsRailCard' aria-hidden='true'>
          <Text textStyle='label'><Skeleton>Today · 4 sessions</Skeleton></Text>
          <Skeleton className='appointmentsRailStackSkeleton' />
          <Text textStyle='body-sm'><Skeleton>Next up 2:00 PM · Client name</Skeleton></Text>
        </div>
      )}
      {ready && <TodayCard appointments={appointments} />}
      {ready && <WeekCard appointments={appointments} anchor={anchor} />}
    </aside>
  );
}
