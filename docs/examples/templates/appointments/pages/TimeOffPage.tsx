import { useId, useState } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Badge,
  Button,
  Card,
  Heading,
  HelperText,
  Icon,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SelectOption,
  Skeleton,
  Text,
  TextField,
  TextFieldInput,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  YearPicker,
  YearPickerCell,
  YearPickerLayout,
} from '@vega-ui/react';
import { ChevronDownIcon, CircleAlertIcon, PalmtreeIcon, Trash2Icon, TriangleAlertIcon } from '@vega-ui/icons';
import { reasons, type Appointment, type TimeOff, type TimeOffReason } from '../data';
import { countDays, formatDateRange, formatShortDate, formatTime, getToday, plural } from '../dates';
import { useRequest } from '../hooks/useRequest';
import { useApp } from '../parts/app';
import { EmptyState } from '../parts/EmptyState';
import { LoadError } from '../parts/LoadError';
import { RangeField } from '../parts/RangeField';
import { SelectField } from '../parts/SelectField';

const ALL_YEARS = '';
const CONFLICTS_SHOWN = 3;

const reasonLabel = (reason: TimeOffReason) => reasons.find((item) => item.value === reason)?.label ?? reason;

const overlaps = (entry: TimeOff, start: string, end: string) => entry.start <= end && entry.end >= start;

const inYear = (entry: TimeOff, year: string) => {
  if (year === ALL_YEARS) return true;
  const first = `${year.slice(0, 4)}-01-01`;
  const last = `${year.slice(0, 4)}-12-31`;
  return overlaps(entry, first, last);
};

const addLabel = (saving: boolean, conflicts: number) => {
  if (saving) return 'Adding…';
  if (conflicts > 0) return `Add and notify ${plural(conflicts, 'client', 'clients')}`;
  return 'Add time off';
};

function YearFilter({ value, onChangeValue, entries }: { value: string, onChangeValue: (year: string) => void, entries: TimeOff[] }) {
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const thisYear = Number(getToday().slice(0, 4));
  const isEmptyYear = (year: string) => !entries.some((entry) => inYear(entry, year));

  const pick = (year: string) => {
    onChangeValue(year);
    setOpen(false);
  };

  return (
    <Popover open={open} onChangeOpen={setOpen} placement='bottom-end'>
      <PopoverTrigger asChild>
        <Button size='sm' variant='secondary' appearance='ghost' aria-haspopup='dialog'>
          {value === ALL_YEARS ? 'All years' : value.slice(0, 4)}
          <Icon size='xs'><ChevronDownIcon /></Icon>
        </Button>
      </PopoverTrigger>
      <PopoverContent role='dialog' aria-labelledby={titleId} className='appointmentsYearPopup'>
        <div className='appointmentsStripHeader'>
          <Text id={titleId} textStyle='label'>Show time off in</Text>
          <Button size='sm' variant='primary' appearance='transparent' onClick={() => pick(ALL_YEARS)}>All years</Button>
        </div>
        <YearPicker
          aria-labelledby={titleId}
          locale='en-US'
          variant='primary'
          value={value}
          onChangeValue={pick}
          disabledDates={isEmptyYear}
          defaultFocusedDate={value === ALL_YEARS ? `${thisYear}-01-01` : value}
          className='appointmentsYearPicker'
        >
          <YearPickerLayout rows={2} cols={4} start={`${thisYear - 4}-01-01`}>
            <YearPickerCell />
          </YearPickerLayout>
        </YearPicker>
      </PopoverContent>
    </Popover>
  );
}

function EntryRow({ entry, onRemove, past }: { entry: TimeOff, onRemove: () => void, past: boolean }) {
  const days = countDays(entry.start, entry.end) + 1;

  return (
    <li className='appointmentsEntry' data-past={past ? '' : undefined}>
      <span className='appointmentsEntryIcon' aria-hidden='true'><Icon size='sm'><PalmtreeIcon /></Icon></span>
      <div className='appointmentsChoiceBody'>
        <div className='appointmentsChoiceTitle'>
          <Text textStyle='label' className='appointmentsNumeric'>{formatDateRange(entry.start, entry.end)}</Text>
          <Badge variant={entry.reason === 'sick' ? 'warning' : 'info'} appearance='ghost'>{reasonLabel(entry.reason)}</Badge>
        </div>
        <Text textStyle='body-sm' className='appointmentsMuted appointmentsWrap'>
          {plural(days, 'day', 'days')}
          {entry.note ? ` · ${entry.note}` : ''}
        </Text>
      </div>
      {!past && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button square size='sm' variant='secondary' appearance='transparent' aria-label={`Remove time off ${formatDateRange(entry.start, entry.end)}`} onClick={onRemove}>
              <Icon><Trash2Icon /></Icon>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <Text textStyle='body-sm'>Remove</Text>
          </TooltipContent>
        </Tooltip>
      )}
    </li>
  );
}

function TimeOffManager({ initial, appointments }: { initial: TimeOff[], appointments: Appointment[] }) {
  const id = useId();
  const { api, notices } = useApp();
  const today = getToday();
  const [entries, setEntries] = useState(initial);
  const [range, setRange] = useState<[string, string]>(['', '']);
  const [reason, setReason] = useState<TimeOffReason>('vacation');
  const [note, setNote] = useState('');
  const [attempted, setAttempted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [year, setYear] = useState(ALL_YEARS);
  const [start, end] = range;
  const complete = start !== '' && end !== '';
  const clash = complete ? entries.find((entry) => overlaps(entry, start, end)) : undefined;
  const conflicts = complete ? appointments.filter((appointment) => appointment.status === 'booked' && appointment.date >= start && appointment.date <= end) : [];

  let rangeError = '';
  if (!complete) rangeError = 'Choose the first and the last day.';
  if (clash !== undefined) rangeError = `Overlaps with ${reasonLabel(clash.reason).toLocaleLowerCase()}, ${formatDateRange(clash.start, clash.end)}.`;
  const showRangeError = rangeError !== '' && (attempted || clash !== undefined);

  const filtered = entries.filter((entry) => inYear(entry, year));
  const upcoming = filtered.filter((entry) => entry.end >= today).sort((first, second) => first.start.localeCompare(second.start));
  const past = filtered.filter((entry) => entry.end < today).sort((first, second) => second.start.localeCompare(first.start));

  const add = async () => {
    setAttempted(true);
    if (rangeError !== '') {
      document.getElementById(`${id}-range`)?.focus();
      return;
    }

    setSaving(true);
    setSaveError('');
    try {
      const entry = await api.saveTimeOff({ id: `${id}-${start}`, start, end, reason, note: note.trim() === '' ? undefined : note.trim() });
      setEntries((current) => [entry, ...current]);
      setRange(['', '']);
      setNote('');
      setAttempted(false);
      const notified = conflicts.length > 0 ? ` · ${plural(conflicts.length, 'client', 'clients')} asked to rebook` : '';
      notices.add({ title: 'Time off added', description: `${formatDateRange(start, end)}${notified}`, tone: 'success' }, { timeout: 5000 });
    } catch (reasonError) {
      setSaveError(reasonError instanceof Error ? reasonError.message : 'Something went wrong.');
    }
    setSaving(false);
  };

  const remove = (entry: TimeOff) => {
    setEntries((current) => current.filter((item) => item.id !== entry.id));
    notices.add({
      title: 'Time off removed',
      description: formatDateRange(entry.start, entry.end),
      tone: 'success',
      action: { label: 'Undo', onAction: () => setEntries((current) => [entry, ...current]) },
    }, { timeout: 6000 });
  };

  return (
    <div className='appointmentsTimeOff'>
      <Card appearance='outline' size='sm' className='appointmentsTimeOffForm' aria-labelledby={`${id}-form-title`}>
        <Heading id={`${id}-form-title`} as='h2' textStyle='title-sm'>Add time off</Heading>
        <div className='appointmentsField'>
          <Label htmlFor={`${id}-range`}>Dates</Label>
          <RangeField
            id={`${id}-range`}
            value={range}
            onChangeValue={(next) => {
              setRange(next);
              setSaveError('');
            }}
            min={today}
            disabledDates={(date) => date < today}
            invalid={showRangeError}
            describedBy={`${id}-range-hint`}
          />
          <HelperText id={`${id}-range-hint`} invalid={showRangeError}>{showRangeError ? rangeError : 'Past days can’t be picked.'}</HelperText>
        </div>
        <div className='appointmentsField'>
          <Label htmlFor={`${id}-reason`}>Reason</Label>
          <SelectField<TimeOffReason> id={`${id}-reason`} value={reason} onChangeValue={(value) => setReason(value ?? 'vacation')}>
            {reasons.map((item) => <SelectOption key={item.value} value={item.value}>{item.label}</SelectOption>)}
          </SelectField>
        </div>
        <div className='appointmentsField'>
          <Label htmlFor={`${id}-note`}>Note <Text textStyle='body-sm' className='appointmentsMuted'>(optional)</Text></Label>
          <TextField size='sm'>
            <TextFieldInput id={`${id}-note`} value={note} maxLength={80} placeholder='Only you can see it' onChange={(event) => setNote(event.currentTarget.value)} />
          </TextField>
        </div>
        {conflicts.length > 0 && (
          <Alert variant='warning'>
            <AlertIcon><TriangleAlertIcon /></AlertIcon>
            <AlertContent>
              <Text>{plural(conflicts.length, 'booking falls', 'bookings fall')} in these days</Text>
              <ul className='appointmentsConflicts'>
                {conflicts.slice(0, CONFLICTS_SHOWN).map((appointment) => (
                  <li key={appointment.id}>
                    <Text textStyle='body-sm' className='appointmentsWrap'>
                      <span className='appointmentsNumeric'>{formatShortDate(appointment.date)}, {formatTime(appointment.start)}</span> · {appointment.client.name}
                    </Text>
                  </li>
                ))}
              </ul>
              {conflicts.length > CONFLICTS_SHOWN && <Text textStyle='body-sm'>and {plural(conflicts.length - CONFLICTS_SHOWN, 'more', 'more')}</Text>}
              <Text textStyle='body-sm'>We’ll ask these clients to pick another time.</Text>
            </AlertContent>
          </Alert>
        )}
        {saveError !== '' && (
          <Alert variant='error'>
            <AlertIcon><CircleAlertIcon /></AlertIcon>
            <AlertContent>
              <Text>Not added</Text>
              <Text textStyle='body-sm'>{saveError} Try again.</Text>
            </AlertContent>
          </Alert>
        )}
        <Button size='sm' onClick={add} disabled={saving} className='appointmentsFormSubmit'>
          {addLabel(saving, conflicts.length)}
        </Button>
      </Card>

      <section aria-labelledby={`${id}-list-title`} className='appointmentsStack appointmentsGapLarge appointmentsTimeOffList'>
        <div className='appointmentsListHeader'>
          <Heading id={`${id}-list-title`} as='h2' textStyle='title-sm'>Scheduled</Heading>
          <YearFilter value={year} onChangeValue={setYear} entries={entries} />
        </div>
        {entries.length === 0 && (
          <EmptyState icon={<PalmtreeIcon />} title='No time off planned'>
            Add vacations, trainings or personal days. Clients won’t be able to book you on those days.
          </EmptyState>
        )}
        {entries.length > 0 && filtered.length === 0 && (
          <EmptyState icon={<PalmtreeIcon />} title={`Nothing in ${year.slice(0, 4)}`} action={<Button size='sm' variant='secondary' appearance='ghost' onClick={() => setYear(ALL_YEARS)}>Show all years</Button>}>
            Pick another year or show everything.
          </EmptyState>
        )}
        {upcoming.length > 0 && (
          <div className='appointmentsStack appointmentsGapMedium'>
            <Text textStyle='label' className='appointmentsMuted'>Upcoming · {upcoming.length}</Text>
            <ul className='appointmentsEntries'>
              {upcoming.map((entry) => <EntryRow key={entry.id} entry={entry} past={false} onRemove={() => remove(entry)} />)}
            </ul>
          </div>
        )}
        {past.length > 0 && (
          <div className='appointmentsStack appointmentsGapMedium'>
            <Text textStyle='label' className='appointmentsMuted'>Past · {past.length}</Text>
            <ul className='appointmentsEntries'>
              {past.map((entry) => <EntryRow key={entry.id} entry={entry} past onRemove={() => remove(entry)} />)}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}

function TimeOffSkeleton() {
  return (
    <div className='appointmentsTimeOff' aria-hidden='true'>
      <Skeleton className='appointmentsTimeOffFormSkeleton' />
      <ul className='appointmentsEntries appointmentsTimeOffList'>
        {Array.from({ length: 4 }, (_, index) => (
          <li key={index} className='appointmentsEntry'>
            <Skeleton className='appointmentsAvatarSkeleton' />
            <div className='appointmentsChoiceBody'>
              <Text textStyle='label'><Skeleton>Jan 12 – Jan 19, 2027</Skeleton></Text>
              <Text textStyle='body-sm'><Skeleton>8 days · Vacation</Skeleton></Text>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TimeOffPage({ appointments, ready }: { appointments: Appointment[], ready: boolean }) {
  const id = useId();
  const { api } = useApp();
  const request = useRequest(api.getTimeOff, 'timeOff');

  return (
    <div className='appointmentsPage'>
      <section aria-labelledby={`${id}-title`} className='appointmentsPageInner appointmentsPageWide' aria-busy={request.status === 'loading'}>
        <div className='appointmentsStepHeader'>
          <Heading id={`${id}-title`} as='h1' textStyle='title-lg'>Time off</Heading>
          <Text textStyle='body' className='appointmentsMuted'>Days you don’t take bookings, on top of your weekly days off.</Text>
        </div>
        {request.status === 'error' && <LoadError title='Time off didn’t load' message={request.error} onRetry={request.retry} />}
        {request.status === 'loading' && <TimeOffSkeleton />}
        {request.status === 'ready' && request.data !== undefined && <TimeOffManager initial={request.data} appointments={ready ? appointments : []} />}
      </section>
    </div>
  );
}
