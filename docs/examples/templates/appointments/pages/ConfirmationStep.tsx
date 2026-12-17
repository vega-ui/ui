import { useId, useState } from 'react';
import {
  Button,
  Card,
  Heading,
  Icon,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Separator,
  Text,
} from '@vega-ui/react';
import { CalendarPlusIcon, ChevronDownIcon, CircleCheckIcon, CircleXIcon, DownloadIcon, ExternalLinkIcon, LinkIcon, MailIcon, MapPinIcon, VideoIcon } from '@vega-ui/icons';
import { STUDIO_ZONE, addOns, type Booking, type Service } from '../data';
import { formatDuration, formatLongDay, formatMoney, formatTime, formatZoneOffset, shiftTime, toMinutes, fromMinutes } from '../dates';
import { useApp } from '../parts/app';
import { PersonAvatar } from '../parts/PersonAvatar';
import { RescheduleDialog } from '../parts/RescheduleDialog';

interface ConfirmationStepProps {
  booking: Booking
  service: Service
  timeZone: string
  onChangeBooking: (booking: Booking) => void
  onStartOver: () => void
}

export function ConfirmationStep({ booking, service, timeZone, onChangeBooking, onStartOver }: ConfirmationStepProps) {
  const id = useId();
  const { api, notices } = useApp();
  const [rescheduling, setRescheduling] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const chosenAddOns = addOns.filter((addOn) => booking.addOnIds.includes(addOn.id));
  const total = service.price + chosenAddOns.reduce((sum, addOn) => sum + addOn.price, 0);
  const start = shiftTime(booking.time, booking.date, STUDIO_ZONE, timeZone);
  const end = fromMinutes((toMinutes(start.time) + service.duration) % 1440);
  const specialistName = booking.specialist?.name ?? 'Your specialist';
  const summary = `${service.name} with ${specialistName}`;

  const addToCalendar = (title: string) => {
    notices.add({ title, tone: 'success' }, { timeout: 4000 });
  };

  const reschedule = async (date: string, time: string) => {
    const updated = await api.reschedule(booking, date, time);
    onChangeBooking(updated);
    setRescheduling(false);
    notices.add({ title: 'Booking moved', description: `${formatLongDay(date)}, ${formatTime(time)}`, tone: 'success' }, { timeout: 5000 });
  };

  const cancel = async () => {
    setCancelling(true);
    try {
      await api.cancel(booking);
      setCancelled(true);
      notices.add({ title: 'Booking cancelled', description: summary, tone: 'success', action: { label: 'Undo', onAction: () => setCancelled(false) } }, { timeout: 6000 });
    } catch (reason) {
      notices.add({ title: reason instanceof Error ? reason.message : 'Something went wrong.', tone: 'error', action: { label: 'Retry', onAction: cancel } }, { timeout: 8000 });
    }
    setCancelling(false);
  };

  return (
    <section aria-labelledby={`${id}-title`} className='appointmentsStep appointmentsConfirmation'>
      <div className='appointmentsConfirmationHeader'>
        <span className='appointmentsConfirmationIcon' data-tone={cancelled ? 'cancelled' : 'booked'} aria-hidden='true'>
          <Icon size='md'>{cancelled ? <CircleXIcon /> : <CircleCheckIcon />}</Icon>
        </span>
        <Heading id={`${id}-title`} as='h1' textStyle='title-lg'>{cancelled ? 'Booking cancelled' : 'You’re booked'}</Heading>
        <Text textStyle='body' className='appointmentsMuted appointmentsWrap'>
          {cancelled ? 'Nothing will be charged. The time is free for others again.' : `A confirmation is on its way to ${booking.email}.`}
        </Text>
      </div>

      <Card appearance='transparent' size='sm' className='appointmentsCard appointmentsConfirmationCard' aria-labelledby={`${id}-service`}>
        <div className='appointmentsConfirmationTop'>
          <div className='appointmentsStack'>
            <Text id={`${id}-service`} textStyle='title-sm' className='appointmentsWrap'>{service.name}</Text>
            <Text textStyle='body-sm' className='appointmentsMuted appointmentsNumeric'>Booking {booking.code}</Text>
          </div>
          <Text textStyle='body-sm' className='appointmentsStatus' data-status={cancelled ? 'cancelled' : 'confirmed'}>
            <span className='appointmentsDot' aria-hidden='true' />
            {cancelled ? 'Cancelled' : 'Confirmed'}
          </Text>
        </div>
        <Separator />
        <dl className='appointmentsFacts'>
          <div className='appointmentsFact'>
            <dt><Text textStyle='body-sm' className='appointmentsMuted'>When</Text></dt>
            <dd className='appointmentsStack'>
              <Text textStyle='body-sm'>{formatLongDay(booking.date)}</Text>
              <Text textStyle='body-sm' className='appointmentsNumeric'>{formatTime(start.time)} – {formatTime(end)} · {formatZoneOffset(timeZone, booking.date)}</Text>
            </dd>
          </div>
          <div className='appointmentsFact'>
            <dt><Text textStyle='body-sm' className='appointmentsMuted'>With</Text></dt>
            <dd className='appointmentsInline appointmentsGapMedium'>
              <PersonAvatar size='xs' name={specialistName} src={booking.specialist?.avatar} decorative />
              <Text textStyle='body-sm' className='appointmentsWrap'>{specialistName}</Text>
            </dd>
          </div>
          <div className='appointmentsFact'>
            <dt><Text textStyle='body-sm' className='appointmentsMuted'>Where</Text></dt>
            <dd className='appointmentsInline appointmentsGapMedium'>
              <Icon size='xs' aria-hidden='true'>{service.online ? <VideoIcon /> : <MapPinIcon />}</Icon>
              <Text textStyle='body-sm'>{service.online ? 'Video call · link in the email' : 'Studio, 2nd floor, room B'}</Text>
            </dd>
          </div>
          <div className='appointmentsFact'>
            <dt><Text textStyle='body-sm' className='appointmentsMuted'>Length</Text></dt>
            <dd><Text textStyle='body-sm'>{formatDuration(service.duration)}</Text></dd>
          </div>
          <div className='appointmentsFact'>
            <dt><Text textStyle='body-sm' className='appointmentsMuted'>Total</Text></dt>
            <dd><Text textStyle='label' className='appointmentsNumeric'>{formatMoney(total)}</Text></dd>
          </div>
        </dl>
        {!cancelled && (
          <>
            <Separator />
            <div className='appointmentsConfirmationActions'>
              <Menu placement='bottom-start' size='sm'>
                <MenuTrigger asChild>
                  <Button size='sm'>
                    <Icon size='xs'><CalendarPlusIcon /></Icon>
                    Add to calendar
                    <Icon size='xs'><ChevronDownIcon /></Icon>
                  </Button>
                </MenuTrigger>
                <MenuContent>
                  <MenuItem onClick={() => addToCalendar('Calendar file downloaded')}>
                    <Icon size='xs'><DownloadIcon /></Icon>
                    Download .ics file
                  </MenuItem>
                  <MenuItem onClick={() => addToCalendar('Opened in your web calendar')}>
                    <Icon size='xs'><ExternalLinkIcon /></Icon>
                    Open in web calendar
                  </MenuItem>
                  <MenuItem onClick={() => addToCalendar('Event link copied')}>
                    <Icon size='xs'><LinkIcon /></Icon>
                    Copy event link
                  </MenuItem>
                  <Separator />
                  <MenuItem onClick={() => addToCalendar(`Details sent to ${booking.email}`)}>
                    <Icon size='xs'><MailIcon /></Icon>
                    Email me the details
                  </MenuItem>
                </MenuContent>
              </Menu>
              <Button size='sm' variant='secondary' appearance='ghost' onClick={() => setRescheduling(true)}>Reschedule</Button>
              <Button size='sm' variant='secondary' appearance='transparent' className='appointmentsDanger' disabled={cancelling} onClick={cancel}>{cancelling ? 'Cancelling…' : 'Cancel booking'}</Button>
            </div>
          </>
        )}
      </Card>

      <Button size='sm' variant='primary' appearance='ghost' onClick={onStartOver} className='appointmentsStartOver'>Book another session</Button>

      <RescheduleDialog
        target={rescheduling ? { serviceId: booking.serviceId, specialistId: booking.specialist?.id ?? booking.specialistId, date: booking.date, time: booking.time, summary } : null}
        onClose={() => setRescheduling(false)}
        onConfirm={reschedule}
      />
    </section>
  );
}
