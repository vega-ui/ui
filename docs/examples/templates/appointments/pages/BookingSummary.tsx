import { Icon, Separator, Text } from '@vega-ui/react';
import { CalendarIcon, ClockIcon, UsersIcon } from '@vega-ui/icons';
import { STUDIO_ZONE, type AddOn, type Service, type Specialist } from '../data';
import { formatDuration, formatLongDay, formatMoney, formatTime, formatZoneOffset, shiftTime } from '../dates';
import { PersonAvatar } from '../parts/PersonAvatar';

interface BookingSummaryProps {
  service?: Service
  addOns: AddOn[]
  specialist?: Specialist
  anySpecialist: boolean
  date: string
  time: string
  timeZone: string
  total: number
}

function SpecialistLine({ specialist, anySpecialist }: { specialist?: Specialist, anySpecialist: boolean }) {
  if (anySpecialist) {
    return (
      <div className='appointmentsSummaryRow'>
        <span className='appointmentsSummaryIcon' aria-hidden='true'><Icon size='sm'><UsersIcon /></Icon></span>
        <Text textStyle='body-sm'>First available specialist</Text>
      </div>
    );
  }

  if (specialist === undefined) {
    return (
      <div className='appointmentsSummaryRow'>
        <span className='appointmentsSummaryIcon' aria-hidden='true'><Icon size='sm'><UsersIcon /></Icon></span>
        <Text textStyle='body-sm' className='appointmentsMuted'>Specialist not chosen</Text>
      </div>
    );
  }

  return (
    <div className='appointmentsSummaryRow'>
      <PersonAvatar size='sm' name={specialist.name} src={specialist.avatar} decorative />
      <Text textStyle='body-sm' className='appointmentsWrap'>{specialist.name}</Text>
    </div>
  );
}

function TimeLine({ date, time, timeZone }: { date: string, time: string, timeZone: string }) {
  if (date === '') {
    return (
      <div className='appointmentsSummaryRow'>
        <span className='appointmentsSummaryIcon' aria-hidden='true'><Icon size='sm'><CalendarIcon /></Icon></span>
        <Text textStyle='body-sm' className='appointmentsMuted'>Date and time not chosen</Text>
      </div>
    );
  }

  const shifted = shiftTime(time === '' ? '00:00' : time, date, STUDIO_ZONE, timeZone);

  return (
    <div className='appointmentsSummaryRow'>
      <span className='appointmentsSummaryIcon' aria-hidden='true'><Icon size='sm'><CalendarIcon /></Icon></span>
      <span className='appointmentsStack'>
        <Text textStyle='body-sm'>{formatLongDay(date)}</Text>
        <Text textStyle='body-sm' className='appointmentsMuted appointmentsNumeric'>
          {time === '' ? 'Time not chosen' : `${formatTime(shifted.time)} · ${formatZoneOffset(timeZone, date)}`}
        </Text>
      </span>
    </div>
  );
}

export function BookingSummary({ service, addOns, specialist, anySpecialist, date, time, timeZone, total }: BookingSummaryProps) {
  if (service === undefined) {
    return <Text textStyle='body-sm' className='appointmentsMuted'>Choose a service to see the price and the next free times.</Text>;
  }

  return (
    <div className='appointmentsSummary'>
      <div className='appointmentsStack'>
        <Text textStyle='label' className='appointmentsWrap'>{service.name}</Text>
        <Text textStyle='body-sm' className='appointmentsMuted appointmentsInline'>
          <Icon size='xs' aria-hidden='true'><ClockIcon /></Icon>
          {formatDuration(service.duration)} · {service.online ? 'Online' : 'At the studio'}
        </Text>
      </div>
      <SpecialistLine specialist={specialist} anySpecialist={anySpecialist} />
      <TimeLine date={date} time={time} timeZone={timeZone} />
      <Separator />
      <dl className='appointmentsPrices'>
        <div className='appointmentsPriceRow'>
          <dt><Text textStyle='body-sm' className='appointmentsMuted'>Session</Text></dt>
          <dd><Text textStyle='body-sm' className='appointmentsNumeric'>{formatMoney(service.price)}</Text></dd>
        </div>
        {addOns.map((addOn) => (
          <div key={addOn.id} className='appointmentsPriceRow'>
            <dt><Text textStyle='body-sm' className='appointmentsMuted'>{addOn.name}</Text></dt>
            <dd><Text textStyle='body-sm' className='appointmentsNumeric'>{formatMoney(addOn.price)}</Text></dd>
          </div>
        ))}
        <div className='appointmentsPriceRow'>
          <dt><Text textStyle='label'>Total</Text></dt>
          <dd><Text textStyle='label' className='appointmentsNumeric'>{formatMoney(total)}</Text></dd>
        </div>
      </dl>
    </div>
  );
}
