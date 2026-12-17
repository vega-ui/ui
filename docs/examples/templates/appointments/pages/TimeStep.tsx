import { useId, useState } from 'react';
import { Button, DayPickerCell, Heading, Label, SelectOption, Skeleton, Text, useDayPickerCellContext } from '@vega-ui/react';
import { STUDIO_ZONE, timeZones, type Slot, type SpecialistCard } from '../data';
import { addDays, formatLongDay, formatShortDate, formatZoneOffset, getToday } from '../dates';
import type { RequestState } from '../hooks/useRequest';
import { useApp } from '../parts/app';
import { LoadError } from '../parts/LoadError';
import { MonthCalendar } from '../parts/MonthCalendar';
import { SelectField } from '../parts/SelectField';
import { SlotPicker, type SlotOption } from '../parts/SlotPicker';
import { WeekStrip } from '../parts/WeekStrip';

const FEW = 3;

interface TimeStepProps {
  specialists: SpecialistCard[]
  specialistId: string
  date: string
  onChangeDate: (date: string) => void
  timeZone: string
  onChangeTimeZone: (timeZone: string) => void
  slots: RequestState<Slot[]>
  options: SlotOption[]
  time: string
  onChangeTime: (time: string) => void
}

const collectAvailability = (specialists: SpecialistCard[], specialistId: string) => {
  const selected = specialists.find((specialist) => specialist.id === specialistId);
  const pool = selected === undefined ? specialists : [selected];
  const availability: Record<string, number> = {};

  for (const specialist of pool) {
    for (const [date, free] of Object.entries(specialist.availability)) {
      availability[date] = (availability[date] ?? 0) + free;
    }
  }

  return availability;
};

function SlotDay({ availability }: { availability: Record<string, number> }) {
  const { date, label } = useDayPickerCellContext();
  const free = date === undefined ? 0 : availability[date] ?? 0;

  if (free === 0 || free > FEW) return <DayPickerCell />;

  return (
    <DayPickerCell aria-label={`${label}, few times left`} className='appointmentsFewDay'>
      <span>{label}</span>
      <span className='appointmentsFewDot' aria-hidden='true' />
    </DayPickerCell>
  );
}

function SlotsSkeleton() {
  return (
    <div className='appointmentsSlotGroups' aria-hidden='true'>
      {['Morning', 'Afternoon'].map((period) => (
        <div key={period} className='appointmentsSlotGroup'>
          <Text textStyle='label'><Skeleton>{period}</Skeleton></Text>
          <div className='appointmentsSlotSkeleton'>
            {Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className='appointmentsSlotSkeletonItem' />)}
          </div>
        </div>
      ))}
    </div>
  );
}

export function TimeStep({ specialists, specialistId, date, onChangeDate, timeZone, onChangeTimeZone, slots, options, time, onChangeTime }: TimeStepProps) {
  const id = useId();
  const { compact } = useApp();
  const [monthShown, setMonthShown] = useState(false);
  const stripShown = compact && !monthShown;
  const today = getToday();
  const availability = collectAvailability(specialists, specialistId);
  const isUnavailable = (day: string) => (availability[day] ?? 0) === 0;
  const nextFree = Object.keys(availability).sort().find((day) => day > date && availability[day] > 0);
  const hasFree = options.some((option) => option.free);

  return (
    <section aria-labelledby={`${id}-title`} className='appointmentsStep'>
      <div className='appointmentsStepHeader'>
        <Heading id={`${id}-title`} as='h1' textStyle='title-lg'>Pick a date and time</Heading>
        <Text textStyle='body' className='appointmentsMuted appointmentsTimeIntro'>Days without free times are dimmed. A dot marks the days that are almost full.</Text>
      </div>

      <div className='appointmentsTimeLayout'>
        {stripShown && (
          <div className='appointmentsStack'>
            <WeekStrip label='Session day' value={date} onChangeValue={onChangeDate} min={today} isDisabled={isUnavailable} />
            <Button size='sm' variant='primary' appearance='transparent' onClick={() => setMonthShown(true)} className='appointmentsMonthToggle'>Show month</Button>
          </div>
        )}
        {!stripShown && (
          <div className='appointmentsCard appointmentsCalendarCard'>
            <MonthCalendar
              label='Session day'
              describedBy={`${id}-legend`}
              value={date}
              onChangeValue={onChangeDate}
              min={today}
              max={addDays(today, 69)}
              disabledDates={isUnavailable}
              cell={<SlotDay availability={availability} />}
              variant='primary'
              className='appointmentsCalendar'
            />
            <Text id={`${id}-legend`} textStyle='caption' className='appointmentsMuted appointmentsInline'>
              <span className='appointmentsFewDot' aria-hidden='true' />
              {`${FEW} or fewer times left`}
            </Text>
            {compact && <Button size='sm' variant='primary' appearance='transparent' onClick={() => setMonthShown(false)}>Show week</Button>}
          </div>
        )}

        <div className='appointmentsStack appointmentsGapLarge appointmentsTimeColumn'>
          <div className='appointmentsField'>
            <Label htmlFor={`${id}-zone`}>Time zone</Label>
            <SelectField<string> id={`${id}-zone`} value={timeZone} onChangeValue={(value) => onChangeTimeZone(value ?? STUDIO_ZONE)}>
              {timeZones.map((zone) => (
                <SelectOption key={zone.value} value={zone.value} label={zone.label}>
                  {zone.label} · {formatZoneOffset(zone.value, date === '' ? today : date)}
                </SelectOption>
              ))}
            </SelectField>
          </div>

          {date === '' && (
            <div className='appointmentsHint'>
              <Text textStyle='body-sm' className='appointmentsMuted'>Pick a day in the calendar to see free times.</Text>
            </div>
          )}

          {date !== '' && (
            <div className='appointmentsStack' aria-busy={slots.status === 'loading'}>
              <Text textStyle='label' id={`${id}-day`}>{formatLongDay(date)}</Text>
              {slots.status === 'loading' && <SlotsSkeleton />}
              {slots.status === 'error' && <LoadError title='Free times didn’t load' message={slots.error} onRetry={slots.retry} />}
              {slots.status === 'ready' && !hasFree && (
                <div className='appointmentsHint'>
                  <Text textStyle='body-sm' className='appointmentsMuted'>This day just filled up.</Text>
                  {nextFree !== undefined && (
                    <Button size='sm' variant='primary' appearance='ghost' onClick={() => onChangeDate(nextFree)}>Show {formatShortDate(nextFree)}</Button>
                  )}
                </div>
              )}
              {slots.status === 'ready' && hasFree && (
                <SlotPicker options={options} value={time} onChangeValue={onChangeTime} wheel={compact} label={`Time on ${formatLongDay(date)}`} />
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
