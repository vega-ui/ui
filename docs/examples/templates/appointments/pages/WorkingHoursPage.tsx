import { useId, useRef, useState, type ReactNode } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Button,
  Combobox,
  ComboboxIcon,
  ComboboxInput,
  ComboboxListbox,
  ComboboxTrigger,
  Fieldset,
  FieldsetLegend,
  Heading,
  HelperText,
  Icon,
  Label,
  ListboxOption,
  Skeleton,
  Switch,
  SwitchIndicator,
  SwitchInput,
  Text,
  TextField,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@vega-ui/react';
import { ChevronDownIcon, CopyIcon, InfoIcon, PlusIcon, Trash2Icon } from '@vega-ui/icons';
import { timeZones, type Break, type WorkingDay, type WorkingHours } from '../data';
import { formatDuration, formatZoneOffset, getToday, toMinutes } from '../dates';
import { useRequest } from '../hooks/useRequest';
import { useApp } from '../parts/app';
import { HoursField } from '../parts/HoursField';
import { LoadError } from '../parts/LoadError';

const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const describeZone = (zone: string) => {
  const known = timeZones.find((item) => item.value === zone);
  const label = known === undefined ? zone : known.label;
  return `${label} (${formatZoneOffset(zone, getToday())})`;
};

const validateDay = (day: WorkingDay) => {
  if (!day.working) return '';
  if (day.start === '' || day.end === '') return 'Enter both the start and the end.';
  if (toMinutes(day.end) <= toMinutes(day.start)) return 'The day must end after it starts.';

  const sorted = [...day.breaks].sort((first, second) => first.start.localeCompare(second.start));
  for (const [index, item] of sorted.entries()) {
    if (item.start === '' || item.end === '') return 'Enter both times of every break.';
    if (toMinutes(item.end) <= toMinutes(item.start)) return 'A break must end after it starts.';
    if (item.start < day.start || item.end > day.end) return 'Breaks must fit inside the working hours.';
    if (index > 0 && item.start < sorted[index - 1].end) return 'Two breaks overlap.';
  }

  return '';
};

const countMinutes = (days: WorkingDay[]) => days.reduce((sum, day) => {
  if (!day.working || validateDay(day) !== '') return sum;
  const breaks = day.breaks.reduce((total, item) => total + toMinutes(item.end) - toMinutes(item.start), 0);
  return sum + toMinutes(day.end) - toMinutes(day.start) - breaks;
}, 0);

function IconAction({ label, onClick, children }: { label: string, onClick: () => void, children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button square size='sm' variant='secondary' appearance='transparent' aria-label={label} onClick={onClick}>{children}</Button>
      </TooltipTrigger>
      <TooltipContent>
        <Text textStyle='body-sm'>{label}</Text>
      </TooltipContent>
    </Tooltip>
  );
}

interface DayRowProps {
  day: WorkingDay
  error: string
  onChange: (day: WorkingDay) => void
}

function DayRow({ day, error, onChange }: DayRowProps) {
  const id = useId();
  const added = useRef(0);
  const name = dayNames[day.weekday];
  const invalid = error !== '';

  const changeBreak = (breakId: string, patch: Partial<Break>) => {
    onChange({ ...day, breaks: day.breaks.map((item) => (item.id === breakId ? { ...item, ...patch } : item)) });
  };

  const addBreak = () => {
    added.current += 1;
    onChange({ ...day, breaks: [...day.breaks, { id: `${id}-break-${added.current}`, start: '12:00', end: '12:30' }] });
  };

  return (
    <div className='appointmentsDayRow' data-off={day.working ? undefined : ''}>
      <div className='appointmentsDayRowMain'>
        <div className='appointmentsDaySwitch'>
          <Switch size='sm'>
            <SwitchInput id={`${id}-working`} checked={day.working} onChange={(event) => onChange({ ...day, working: event.currentTarget.checked })} />
            <SwitchIndicator />
          </Switch>
          <Label htmlFor={`${id}-working`}>{name}</Label>
        </div>
        {!day.working && <Text textStyle='body-sm' className='appointmentsMuted appointmentsDayOff'>Day off</Text>}
        {day.working && (
          <div className='appointmentsDayTimes'>
            <HoursField label={`${name} start`} value={day.start} onChangeValue={(start) => onChange({ ...day, start })} invalid={invalid} describedBy={`${id}-error`} />
            <span className='appointmentsMuted' aria-hidden='true'>–</span>
            <HoursField label={`${name} end`} value={day.end} onChangeValue={(end) => onChange({ ...day, end })} invalid={invalid} describedBy={`${id}-error`} />
            <Button size='sm' variant='secondary' appearance='transparent' onClick={addBreak} aria-label={`Add break on ${name}`}>
              <Icon size='xs'><PlusIcon /></Icon>
              <span className='appointmentsAddBreakText'>Add break</span>
            </Button>
          </div>
        )}
      </div>
      {day.working && day.breaks.map((item, index) => (
        <div key={item.id} className='appointmentsBreakRow'>
          <Text textStyle='body-sm' className='appointmentsMuted appointmentsBreakLabel'>Break {index + 1}</Text>
          <div className='appointmentsDayTimes'>
            <HoursField label={`${name} break ${index + 1} start`} value={item.start} onChangeValue={(start) => changeBreak(item.id, { start })} />
            <span className='appointmentsMuted' aria-hidden='true'>–</span>
            <HoursField label={`${name} break ${index + 1} end`} value={item.end} onChangeValue={(end) => changeBreak(item.id, { end })} />
            <IconAction label={`Remove break ${index + 1} on ${name}`} onClick={() => onChange({ ...day, breaks: day.breaks.filter((other) => other.id !== item.id) })}>
              <Icon><Trash2Icon /></Icon>
            </IconAction>
          </div>
        </div>
      ))}
      {invalid && <HelperText id={`${id}-error`} invalid className='appointmentsDayError'>{error}</HelperText>}
    </div>
  );
}

function HoursForm({ initial }: { initial: WorkingHours }) {
  const id = useId();
  const { api, notices } = useApp();
  const [hours, setHours] = useState(initial);
  const [zoneText, setZoneText] = useState(describeZone(initial.timeZone));
  const [attempted, setAttempted] = useState(false);
  const [saving, setSaving] = useState(false);
  const search = zoneText.trim().toLocaleLowerCase();
  const zoneMatches = timeZones.filter((zone) => describeZone(zone.value).toLocaleLowerCase().includes(search));
  const shownZones = zoneText === describeZone(hours.timeZone) ? timeZones : zoneMatches;
  const errors = hours.days.map(validateDay);
  const working = hours.days.filter((day) => day.working).length;
  const total = countMinutes(hours.days);

  const changeDay = (next: WorkingDay) => {
    setHours({ ...hours, days: hours.days.map((day) => (day.weekday === next.weekday ? next : day)) });
  };

  const copyMonday = () => {
    const monday = hours.days[0];
    const copyTo = (day: WorkingDay): WorkingDay => {
      if (day.weekday === 0 || day.weekday > 4) return day;
      const breaks = monday.breaks.map((item) => ({ ...item, id: `${item.id}-${day.weekday}` }));
      return { ...monday, weekday: day.weekday, breaks };
    };
    setHours({ ...hours, days: hours.days.map(copyTo) });
  };

  const save = async () => {
    setAttempted(true);
    if (errors.some((error) => error !== '')) return;

    setSaving(true);
    try {
      await api.saveWorkingHours(hours);
      notices.add({ title: 'Working hours saved', description: `${formatDuration(total)} a week. Clients see the new times right away.`, tone: 'success' }, { timeout: 5000 });
    } catch (reason) {
      notices.add({ title: reason instanceof Error ? reason.message : 'Something went wrong.', tone: 'error', action: { label: 'Retry', onAction: save } }, { timeout: 8000 });
    }
    setSaving(false);
  };

  return (
    <div className='appointmentsStack appointmentsGapLarge'>
      {working === 0 && (
        <Alert variant='info'>
          <AlertIcon><InfoIcon /></AlertIcon>
          <AlertContent>
            <Text>Clients can’t book you yet</Text>
            <Text textStyle='body-sm'>Turn on the days you work, set the hours and save. Booking opens right after.</Text>
          </AlertContent>
        </Alert>
      )}

      <div className='appointmentsField appointmentsZoneField'>
        <Label htmlFor={`${id}-zone`}>Time zone</Label>
        <Combobox<string>
          size='sm'
          value={hours.timeZone}
          onChangeValue={(value) => {
            if (value !== null) setHours({ ...hours, timeZone: value });
          }}
        >
          <TextField size='sm'>
            <ComboboxInput id={`${id}-zone`} value={zoneText} onChange={(event) => setZoneText(event.currentTarget.value)} aria-describedby={`${id}-zone-hint`} />
            <ComboboxTrigger square aria-label='Show time zones'>
              <ComboboxIcon><ChevronDownIcon /></ComboboxIcon>
            </ComboboxTrigger>
          </TextField>
          <ComboboxListbox aria-label='Time zones'>
            {shownZones.map((zone) => (
              <ListboxOption key={zone.value} value={zone.value} label={describeZone(zone.value)}>{describeZone(zone.value)}</ListboxOption>
            ))}
          </ComboboxListbox>
        </Combobox>
        <HelperText id={`${id}-zone-hint`}>{shownZones.length === 0 ? `No time zone matches “${zoneText.trim()}”.` : 'Clients see your times converted to their own zone.'}</HelperText>
      </div>

      <Fieldset className='appointmentsFieldset'>
        <FieldsetLegend>Weekly hours</FieldsetLegend>
        <div className='appointmentsDays'>
          {hours.days.map((day, index) => (
            <DayRow key={day.weekday} day={day} error={attempted ? errors[index] : ''} onChange={changeDay} />
          ))}
        </div>
      </Fieldset>

      <div className='appointmentsHoursFooter'>
        <Text textStyle='body-sm' className='appointmentsMuted appointmentsNumeric'>
          {working === 0 ? 'No working days yet' : `${formatDuration(total)} a week across ${working} ${working === 1 ? 'day' : 'days'}`}
        </Text>
        <Button size='sm' variant='secondary' appearance='ghost' onClick={copyMonday} disabled={!hours.days[0].working}>
          <Icon size='xs'><CopyIcon /></Icon>
          Copy Monday to weekdays
        </Button>
        <Button size='sm' onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save hours'}</Button>
      </div>
    </div>
  );
}

function HoursSkeleton() {
  return (
    <div className='appointmentsDays' aria-hidden='true'>
      {dayNames.map((name) => (
        <div key={name} className='appointmentsDayRow'>
          <div className='appointmentsDayRowMain'>
            <Text textStyle='label'><Skeleton>{name}</Skeleton></Text>
            <Skeleton className='appointmentsHoursSkeleton' />
          </div>
        </div>
      ))}
    </div>
  );
}

export function WorkingHoursPage() {
  const id = useId();
  const { api } = useApp();
  const request = useRequest(api.getWorkingHours, 'hours');

  return (
    <div className='appointmentsPage'>
      <section aria-labelledby={`${id}-title`} className='appointmentsPageInner' aria-busy={request.status === 'loading'}>
        <div className='appointmentsStepHeader'>
          <Heading id={`${id}-title`} as='h1' textStyle='title-lg'>Working hours</Heading>
          <Text textStyle='body' className='appointmentsMuted'>The hours clients can book, every week. Time off is set separately.</Text>
        </div>
        {request.status === 'error' && <LoadError title='Working hours didn’t load' message={request.error} onRetry={request.retry} />}
        {request.status === 'loading' && <HoursSkeleton />}
        {request.status === 'ready' && request.data !== undefined && <HoursForm initial={request.data} />}
      </section>
    </div>
  );
}
