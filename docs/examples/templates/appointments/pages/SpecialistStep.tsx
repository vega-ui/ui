import { useId, useState } from 'react';
import {
  Button,
  Combobox,
  ComboboxIcon,
  ComboboxInput,
  ComboboxListbox,
  ComboboxTrigger,
  Heading,
  Icon,
  Label,
  ListboxOption,
  Radio,
  Skeleton,
  Text,
  TextField,
} from '@vega-ui/react';
import { ChevronDownIcon, StarIcon, UserRoundXIcon, UsersIcon } from '@vega-ui/icons';
import { ANY_SPECIALIST, type Service, type SpecialistCard } from '../data';
import { formatCount, formatShortDate, formatTime, formatWeekday, getToday, addDays } from '../dates';
import type { RequestState } from '../hooks/useRequest';
import { EmptyState } from '../parts/EmptyState';
import { LoadError } from '../parts/LoadError';
import { PersonAvatar } from '../parts/PersonAvatar';

interface SpecialistStepProps {
  request: RequestState<SpecialistCard[]>
  service: Service
  specialistId: string
  onChangeSpecialist: (specialistId: string) => void
  onChangeService: () => void
}

const describeNext = (slot: SpecialistCard['nextSlot']) => {
  if (slot === undefined) return 'Fully booked for 10 weeks';
  const today = getToday();
  let day = `${formatWeekday(slot.date)}, ${formatShortDate(slot.date)}`;
  if (slot.date === today) day = 'Today';
  if (slot.date === addDays(today, 1)) day = 'Tomorrow';
  return `${day} · ${formatTime(slot.time)}`;
};

const earliest = (specialists: SpecialistCard[]) => {
  const slots = specialists.flatMap((specialist) => (specialist.nextSlot === undefined ? [] : [specialist.nextSlot]));
  const sorted = slots.sort((first, second) => `${first.date}${first.time}`.localeCompare(`${second.date}${second.time}`));
  return sorted[0];
};

function NextSlot({ slot }: { slot: SpecialistCard['nextSlot'] }) {
  return (
    <Text textStyle='body-sm' className='appointmentsStatus appointmentsNextSlot' data-status={slot === undefined ? 'full' : 'free'}>
      <span className='appointmentsDot' aria-hidden='true' />
      {describeNext(slot)}
    </Text>
  );
}

function SpecialistSkeleton() {
  return (
    <div className='appointmentsChoices' aria-hidden='true'>
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className='appointmentsChoice'>
          <Skeleton className='appointmentsRadioSkeleton' />
          <Skeleton className='appointmentsAvatarSkeleton' />
          <span className='appointmentsChoiceBody'>
            <Text textStyle='label'><Skeleton>Maya Lindqvist</Skeleton></Text>
            <Text textStyle='body-sm'><Skeleton>Design lead · 4.9 (212)</Skeleton></Text>
          </span>
        </div>
      ))}
    </div>
  );
}

interface SpecialistChoiceProps {
  specialist: SpecialistCard
  name: string
  checked: boolean
  onCheck: () => void
}

function SpecialistChoice({ specialist, name, checked, onCheck }: SpecialistChoiceProps) {
  return (
    <label className='appointmentsChoice'>
      <Radio size='sm' name={name} value={specialist.id} checked={checked} onChange={onCheck} className='appointmentsChoiceControl' />
      <PersonAvatar name={specialist.name} src={specialist.avatar} decorative />
      <span className='appointmentsChoiceBody'>
        <Text textStyle='label' className='appointmentsWrap'>{specialist.name}</Text>
        <Text textStyle='body-sm' className='appointmentsMuted appointmentsMeta'>
          {specialist.title && <span className='appointmentsWrap'>{specialist.title}</span>}
          {specialist.rating !== undefined && (
            <span className='appointmentsInline appointmentsNumeric'>
              <Icon size='xs' aria-hidden='true'><StarIcon /></Icon>
              {specialist.rating.toFixed(1)} ({formatCount(specialist.reviews)})
            </span>
          )}
          {specialist.rating === undefined && <span>New on Slate</span>}
        </Text>
      </span>
      <NextSlot slot={specialist.nextSlot} />
    </label>
  );
}

export function SpecialistStep({ request, service, specialistId, onChangeSpecialist, onChangeService }: SpecialistStepProps) {
  const id = useId();
  const [query, setQuery] = useState('');
  const specialists = request.data ?? [];
  const search = query.trim().toLocaleLowerCase();
  const matches = specialists.filter((specialist) => specialist.name.toLocaleLowerCase().includes(search));
  const first = earliest(specialists);

  return (
    <section aria-labelledby={`${id}-title`} className='appointmentsStep'>
      <div className='appointmentsStepHeader'>
        <Heading id={`${id}-title`} as='h1' textStyle='title-lg'>Choose a specialist</Heading>
        <Text textStyle='body' className='appointmentsMuted appointmentsWrap'>Everyone here offers {service.name}.</Text>
      </div>

      {request.status === 'error' && <LoadError title='Specialists didn’t load' message={request.error} onRetry={request.retry} />}

      {request.status === 'loading' && <SpecialistSkeleton />}

      {request.status === 'ready' && specialists.length === 0 && (
        <EmptyState
          icon={<UserRoundXIcon />}
          title='No specialists are free'
          action={<Button size='sm' variant='secondary' appearance='ghost' onClick={onChangeService}>Choose another service</Button>}
        >
          Nobody offers {service.name} right now. New times usually open on Mondays.
        </EmptyState>
      )}

      {request.status === 'ready' && specialists.length > 0 && (
        <div className='appointmentsStack appointmentsGapLarge'>
          <div className='appointmentsField'>
            <Label htmlFor={`${id}-search`}>Find a specialist</Label>
            <Combobox<string>
              size='sm'
              value={specialistId === ANY_SPECIALIST || specialistId === '' ? null : specialistId}
              onChangeValue={(value) => {
                if (value !== null) onChangeSpecialist(value);
              }}
            >
              <TextField size='sm'>
                <ComboboxInput id={`${id}-search`} placeholder='Type a name' value={query} onChange={(event) => setQuery(event.currentTarget.value)} />
                <ComboboxTrigger square aria-label='Show specialists'>
                  <ComboboxIcon><ChevronDownIcon /></ComboboxIcon>
                </ComboboxTrigger>
              </TextField>
              <ComboboxListbox aria-label='Specialists'>
                {matches.map((specialist) => (
                  <ListboxOption key={specialist.id} value={specialist.id} label={specialist.name}>
                    <span className='appointmentsOption'>
                      <PersonAvatar size='xs' name={specialist.name} src={specialist.avatar} decorative />
                      <span className='appointmentsTruncate'>{specialist.name}</span>
                    </span>
                  </ListboxOption>
                ))}
              </ComboboxListbox>
            </Combobox>
          </div>

          <div role='radiogroup' aria-label='Specialist' className='appointmentsChoices'>
            {search === '' && (
              <label className='appointmentsChoice'>
                <Radio size='sm' name={`${id}-specialist`} value={ANY_SPECIALIST} checked={specialistId === ANY_SPECIALIST} onChange={() => onChangeSpecialist(ANY_SPECIALIST)} className='appointmentsChoiceControl' />
                <span className='appointmentsAnyIcon' aria-hidden='true'><Icon size='sm'><UsersIcon /></Icon></span>
                <span className='appointmentsChoiceBody'>
                  <Text textStyle='label'>Any available</Text>
                  <Text textStyle='body-sm' className='appointmentsMuted'>The most free times. We match you with a specialist.</Text>
                </span>
                <NextSlot slot={first} />
              </label>
            )}
            {matches.map((specialist) => (
              <SpecialistChoice key={specialist.id} specialist={specialist} name={`${id}-specialist`} checked={specialist.id === specialistId} onCheck={() => onChangeSpecialist(specialist.id)} />
            ))}
          </div>
          {matches.length === 0 && <Text textStyle='body-sm' className='appointmentsMuted'>Nobody named “{query.trim()}” offers this service.</Text>}
        </div>
      )}
    </section>
  );
}
