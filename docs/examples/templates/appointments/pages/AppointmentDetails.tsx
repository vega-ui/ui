import type { ReactNode } from 'react';
import { Button, Heading, Icon, Text } from '@vega-ui/react';
import { CalendarIcon, ClockIcon, MailIcon, NotebookTextIcon, PhoneIcon } from '@vega-ui/icons';
import type { Appointment } from '../data';
import { formatDuration, formatLongDay, formatTime, fromMinutes, toMinutes } from '../dates';
import { PersonAvatar } from '../parts/PersonAvatar';

interface AppointmentDetailsProps {
  appointment: Appointment
  titleId: string
  close: ReactNode
  onMarkDone: () => void
  onReschedule: () => void
  onCancel: () => void
}

export function AppointmentDetails({ appointment, titleId, close, onMarkDone, onReschedule, onCancel }: AppointmentDetailsProps) {
  const end = fromMinutes(toMinutes(appointment.start) + appointment.duration);
  const done = appointment.status === 'done';

  return (
    <div className='appointmentsDetails'>
      <div className='appointmentsDetailsHeader'>
        <PersonAvatar name={appointment.client.name} src={appointment.client.avatar} decorative />
        <div className='appointmentsStack'>
          <Heading id={titleId} as='h3' textStyle='title-sm' className='appointmentsWrap'>{appointment.client.name}</Heading>
          <Text textStyle='body-sm' className='appointmentsStatus' data-status={done ? 'done' : 'confirmed'}>
            <span className='appointmentsDot' aria-hidden='true' />
            {done ? 'Done' : 'Booked'}
          </Text>
        </div>
        {close}
      </div>
      <ul className='appointmentsDetailsList'>
        <li>
          <span className='appointmentsHueDot' data-hue={appointment.hue} aria-hidden='true' />
          <Text textStyle='body-sm' className='appointmentsWrap'>{appointment.serviceName}</Text>
        </li>
        <li>
          <Icon size='xs' aria-hidden='true'><CalendarIcon /></Icon>
          <Text textStyle='body-sm'>{formatLongDay(appointment.date)}</Text>
        </li>
        <li>
          <Icon size='xs' aria-hidden='true'><ClockIcon /></Icon>
          <Text textStyle='body-sm' className='appointmentsNumeric'>{formatTime(appointment.start)} – {formatTime(end)} · {formatDuration(appointment.duration)}</Text>
        </li>
        {appointment.client.email && (
          <li>
            <Icon size='xs' aria-hidden='true'><MailIcon /></Icon>
            <Text textStyle='body-sm' className='appointmentsWrap'>{appointment.client.email}</Text>
          </li>
        )}
        {appointment.client.phone && (
          <li>
            <Icon size='xs' aria-hidden='true'><PhoneIcon /></Icon>
            <Text textStyle='body-sm' className='appointmentsNumeric'>{appointment.client.phone}</Text>
          </li>
        )}
        <li>
          <Icon size='xs' aria-hidden='true'><NotebookTextIcon /></Icon>
          <Text textStyle='body-sm' className={appointment.notes ? 'appointmentsWrap' : 'appointmentsMuted'}>{appointment.notes ?? 'No notes from the client.'}</Text>
        </li>
      </ul>
      {!done && (
        <div className='appointmentsDetailsActions'>
          <Button size='sm' onClick={onMarkDone}>Mark as done</Button>
          <Button size='sm' variant='secondary' appearance='ghost' onClick={onReschedule}>Reschedule</Button>
          <Button size='sm' variant='secondary' appearance='transparent' className='appointmentsDanger' onClick={onCancel}>Cancel</Button>
        </div>
      )}
    </div>
  );
}
