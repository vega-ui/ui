import { Fragment, useId, useState, type FormEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Avatar,
  AvatarFallback,
  AvatarStack,
  AvatarStackItem,
  Badge,
  Button,
  Card,
  Combobox,
  ComboboxIcon,
  ComboboxInput,
  ComboboxListbox,
  ComboboxTrigger,
  Heading,
  HelperText,
  Icon,
  Label,
  ListboxOption,
  SelectOption,
  Skeleton,
  Text,
  TextArea,
  TextField,
} from '@vega-ui/react';
import {
  BellRingIcon,
  ChevronDownIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  FileQuestionIcon,
  HandIcon,
  MessageSquareIcon,
  RadioTowerIcon,
} from '@vega-ui/icons';
import { getPeople, people, personName, type Incident, type IncidentStatus, type Severity, type TimelineEntry } from '../data';
import { useConsole } from '../lib/context';
import { useLive } from '../lib/store';
import { useResource } from '../lib/useResource';
import { clockTime, dateTime, duration, initialsOf, shortDate } from '../format';
import { CloseButton, EmptyState, ErrorState, severityVariant } from '../parts/common';
import { SelectField } from '../parts/fields';
import { ResponsiveDialog } from '../parts/ResponsiveDialog';

type Update = (incidents: Incident[]) => void;

const statusLabels: Record<IncidentStatus, string> = {
  open: 'Waiting for someone',
  acknowledged: 'Being handled',
  resolved: 'Resolved',
};

const statusVariant: Record<IncidentStatus, 'error' | 'warning' | 'success'> = {
  open: 'error',
  acknowledged: 'warning',
  resolved: 'success',
};

const kindHues: Partial<Record<TimelineEntry['kind'], string>> = { alert: 'red', status: 'primary' };

const kindIcons: Record<TimelineEntry['kind'], typeof BellRingIcon> = {
  alert: BellRingIcon,
  status: RadioTowerIcon,
  comment: MessageSquareIcon,
  event: HandIcon,
};

const severityText: Record<Severity, string> = {
  sev1: 'SEV1 · Critical',
  sev2: 'SEV2 · Major',
  sev3: 'SEV3 · Minor',
};

const severityHint: Record<Severity, string> = {
  sev1: 'Customers affected, page everyone',
  sev2: 'Degraded service',
  sev3: 'No customer impact',
};

function Timeline({ entries }: { entries: TimelineEntry[] }) {
  const ordered = [...entries].sort((left, right) => left.at - right.at);
  let lastDay = '';

  return (
    <ol className='cloudConsoleTimeline'>
      {ordered.map((entry) => {
        const KindIcon = kindIcons[entry.kind];
        const day = shortDate.format(entry.at);
        const showDay = day !== lastDay;
        const time = <time dateTime={new Date(entry.at).toISOString()}>{clockTime.format(entry.at)}</time>;
        lastDay = day;
        return (
          <Fragment key={entry.id}>
            {showDay && <li className='cloudConsoleTimelineDay'><Text textStyle='caption'>{day}</Text></li>}
            {entry.kind === 'comment' ? (
              <li className='cloudConsoleMessage' data-own={entry.authorId === people[0].id || undefined}>
                <Avatar size='sm' aria-hidden='true'><AvatarFallback>{initialsOf(personName(entry.authorId))}</AvatarFallback></Avatar>
                <div className='cloudConsoleStack cloudConsoleShrink'>
                  <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>
                    <strong className='cloudConsoleTimelineAuthor'>{personName(entry.authorId)}</strong> · {time}
                  </Text>
                  <Text textStyle='body-sm' className='cloudConsoleMessageBubble cloudConsoleBreak'>{entry.text}</Text>
                </div>
              </li>
            ) : (
              <li className='cloudConsoleTimelineEntry'>
                <span className='cloudConsoleMarker' data-hue={kindHues[entry.kind]} aria-hidden='true'><Icon size='2xs'><KindIcon /></Icon></span>
                <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleBreak'>
                  {entry.authorId && <>{personName(entry.authorId)} · </>}{entry.text} · <span className='cloudConsoleNumeric'>{time}</span>
                </Text>
              </li>
            )}
          </Fragment>
        );
      })}
    </ol>
  );
}

function NoteForm({ incident, onUpdate }: { incident: Incident, onUpdate: Update }) {
  const { api } = useConsole();
  const id = useId();
  const [text, setText] = useState('');
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const note = text.trim();
    if (note === '') return;
    setPending(true);
    onUpdate(await api.addNote(incident.id, note));
    setPending(false);
    setText('');
  };

  return (
    <form onSubmit={submit} className='cloudConsoleNoteForm'>
      <Label size='sm' htmlFor={`${id}-note`} className='cloudConsoleVisuallyHidden'>Add a note</Label>
      <TextArea
        id={`${id}-note`}
        size='sm'
        rows={2}
        placeholder='Add a note for responders: what you tried, what you see…'
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) event.currentTarget.form?.requestSubmit();
        }}
      />
      <div className='cloudConsoleSpread'>
        <Text textStyle='caption' className='cloudConsoleMuted'>⌘ Enter to post</Text>
        <Button type='submit' size='sm' variant='secondary' appearance='ghost' disabled={pending || text.trim() === ''}>{pending ? 'Posting…' : 'Post note'}</Button>
      </div>
    </form>
  );
}

function AssigneeField({ incident, onUpdate }: { incident: Incident, onUpdate: Update }) {
  const { api } = useConsole();
  const id = useId();
  const team = getPeople(api.scenario);
  const [query, setQuery] = useState(incident.assigneeId === null ? '' : personName(incident.assigneeId));
  const text = query.trim().toLowerCase();
  const current = incident.assigneeId === null ? '' : personName(incident.assigneeId);
  const matches = text === '' || query === current ? team : team.filter((person) => person.name.toLowerCase().includes(text) || person.email.includes(text));

  const assign = async (personId: string | null) => {
    if (personId === null) return;
    setQuery(personName(personId));
    onUpdate(await api.assign(incident.id, personId));
  };

  return (
    <div className='cloudConsoleField'>
      <Label size='sm' htmlFor={`${id}-assignee`}>Assignee</Label>
      <Combobox size='sm' value={incident.assigneeId} onChangeValue={assign}>
        <TextField size='sm'>
          <ComboboxInput id={`${id}-assignee`} placeholder='Search people' value={query} disabled={incident.status === 'resolved'} onChange={(event) => setQuery(event.target.value)} onBlur={() => setQuery(current)} />
          <ComboboxTrigger square aria-label='Show people' disabled={incident.status === 'resolved'}>
            <ComboboxIcon><ChevronDownIcon /></ComboboxIcon>
          </ComboboxTrigger>
        </TextField>
        <ComboboxListbox aria-label='People' className='cloudConsoleComboList'>
          {matches.map((person) => (
            <ListboxOption key={person.id} value={person.id} label={person.name}>
              <span className='cloudConsoleStack cloudConsoleShrink'>
                <span className='cloudConsoleTruncate'>{person.name}</span>
                <Text textStyle='caption' className='cloudConsoleOptionHint cloudConsoleTruncate'>{person.email}</Text>
              </span>
            </ListboxOption>
          ))}
        </ComboboxListbox>
      </Combobox>
      {matches.length === 0 && <HelperText size='sm'>Nobody matches “{query}”.</HelperText>}
    </div>
  );
}

function ResolveDialog({ incident, open, onChangeOpen, onUpdate }: { incident: Incident, open: boolean, onChangeOpen(open: boolean): void, onUpdate: Update }) {
  const { api, notify } = useConsole();
  const id = useId();
  const [summary, setSummary] = useState('');
  const [pending, setPending] = useState(false);
  const [touched, setTouched] = useState(false);
  const invalid = touched && summary.trim().length < 10;
  const firing = incident.alerts.filter((alert) => alert.firing).length;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (summary.trim().length < 10) return;
    setPending(true);
    onUpdate(await api.resolve(incident.id, summary.trim()));
    setPending(false);
    onChangeOpen(false);
    notify({ tone: 'success', title: `${incident.id} resolved`, description: 'Responders were notified.' });
  };

  return (
    <ResponsiveDialog open={open} onChangeOpen={onChangeOpen} aria-labelledby={`${id}-title`}>
        <form noValidate onSubmit={submit}>
          <div className='cloudConsoleDialogHeader'>
            <Heading id={`${id}-title`} as='h2' textStyle='title'>Resolve incident</Heading>
            <CloseButton type='button' label='Close' onClick={() => onChangeOpen(false)} />
          </div>
          <div className='cloudConsoleDialogBody'>
            {firing > 0 && (
              <Alert variant='warning'>
                <AlertIcon><CircleAlertIcon /></AlertIcon>
                <AlertContent>
                  <Text>{firing === 1 ? '1 alert is still firing' : `${firing} alerts are still firing`}</Text>
                  <Text textStyle='body-sm'>Resolving silences them for this incident. They open a new one if they fire again.</Text>
                </AlertContent>
              </Alert>
            )}
            <div className='cloudConsoleField'>
              <Label size='sm' htmlFor={`${id}-summary`}>Summary</Label>
              <TextArea id={`${id}-summary`} size='sm' rows={4} value={summary} placeholder='What happened and what fixed it' aria-invalid={invalid || undefined} aria-describedby={`${id}-hint`} onChange={(event) => setSummary(event.target.value)} />
              <HelperText id={`${id}-hint`} size='sm' invalid={invalid}>{invalid ? 'Write at least 10 characters so the next on-call understands.' : 'Added to the timeline and the postmortem draft.'}</HelperText>
            </div>
          </div>
          <div className='cloudConsoleDialogFooter'>
            <Button type='button' size='sm' variant='secondary' appearance='ghost' onClick={() => onChangeOpen(false)}>Cancel</Button>
            <Button type='submit' size='sm' disabled={pending}>{pending ? 'Resolving…' : 'Resolve'}</Button>
          </div>
        </form>
    </ResponsiveDialog>
  );
}

function Details({ incident, onUpdate }: { incident: Incident, onUpdate: Update }) {
  const { api, navigate } = useConsole();
  const id = useId();

  const changeSeverity = async (severity: Severity | null) => {
    if (severity === null || severity === incident.severity) return;
    onUpdate(await api.setSeverity(incident.id, severity));
  };

  return (
    <div className='cloudConsoleIncidentSide'>
      <Card size='sm' className='cloudConsoleCard'>
        <AssigneeField key={incident.assigneeId} incident={incident} onUpdate={onUpdate} />
        <div className='cloudConsoleField'>
          <Label size='sm' htmlFor={`${id}-severity`}>Severity</Label>
          <SelectField<Severity> id={`${id}-severity`} value={incident.severity} onChangeValue={changeSeverity} disabled={incident.status === 'resolved'} display={severityText[incident.severity]} className='cloudConsoleWide'>
            {(Object.keys(severityText) as Severity[]).map((severity) => (
              <SelectOption key={severity} value={severity} label={severityText[severity]}>
                <span className='cloudConsoleStack'>
                  <span>{severityText[severity]}</span>
                  <Text textStyle='caption' className='cloudConsoleOptionHint'>{severityHint[severity]}</Text>
                </span>
              </SelectOption>
            ))}
          </SelectField>
        </div>
        <div className='cloudConsoleField'>
          <Text textStyle='label-sm'>Responders</Text>
          {incident.responders.length === 0 && <Text textStyle='body-sm' className='cloudConsoleMuted'>Nobody has joined yet.</Text>}
          {incident.responders.length > 0 && (
            <div className='cloudConsoleRow'>
              <AvatarStack size='sm' role='group' aria-label='Responders'>
                {incident.responders.slice(0, 5).map((personId) => (
                  <AvatarStackItem key={personId} role='img' aria-label={personName(personId)}>
                    <AvatarFallback>{initialsOf(personName(personId))}</AvatarFallback>
                  </AvatarStackItem>
                ))}
              </AvatarStack>
              <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleTruncate'>
                {incident.responders.length === 1 ? personName(incident.responders[0]) : `${personName(incident.responders[0])} and ${incident.responders.length - 1} more`}
              </Text>
            </div>
          )}
        </div>
      </Card>
      <Card size='sm' className='cloudConsoleCard'>
        <Heading as='h2' textStyle='label-lg'>Affected</Heading>
        <div className='cloudConsoleStack'>
          <Text textStyle='caption' className='cloudConsoleMuted'>Cluster</Text>
          <button type='button' className='cloudConsoleRowLink cloudConsoleTruncate' onClick={() => navigate({ page: 'services', serviceId: incident.clusterId })}>{incident.clusterName}</button>
        </div>
        <ul className='cloudConsoleServiceList' aria-label='Affected services'>
          {incident.services.map((service) => <li key={service}><Badge variant='neutral'>{service}</Badge></li>)}
        </ul>
      </Card>
      <Card size='sm' className='cloudConsoleCard'>
        <Heading as='h2' textStyle='label-lg'>Linked alerts</Heading>
        <ul className='cloudConsoleLinkedAlerts'>
          {incident.alerts.map((alert) => (
            <li key={alert.id} className='cloudConsoleLinkedAlert'>
              <span className='cloudConsoleDot' data-health={alert.firing ? 'critical' : 'healthy'} aria-hidden='true' />
              <div className='cloudConsoleStack cloudConsoleShrink'>
                <Text textStyle='body-sm' className='cloudConsoleBreak'>{alert.name}</Text>
                <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>{alert.firing ? 'Firing' : 'Recovered'} · {alert.value}</Text>
              </div>
            </li>
          ))}
        </ul>
        <Text textStyle='caption' className='cloudConsoleMuted'>Opened {api.scenario === 'stress' ? 'by rule automation' : 'automatically'} from these rules.</Text>
      </Card>
    </div>
  );
}

function IncidentBody({ incident, onUpdate }: { incident: Incident, onUpdate: Update }) {
  const { api, notify } = useConsole();
  const { asOf } = useLive();
  const [resolving, setResolving] = useState(false);
  const [round, setRound] = useState(0);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');
  const elapsed = (incident.resolvedAt ?? asOf ?? incident.startedAt) - incident.startedAt;

  const acknowledge = async () => {
    setPending(true);
    setFailure('');
    try {
      let incidents = await api.acknowledge(incident.id);
      if (incidents.find((item) => item.id === incident.id)?.assigneeId !== api.you.id) incidents = await api.assign(incident.id, api.you.id);
      onUpdate(incidents);
      notify({ tone: 'success', title: 'It’s yours', description: 'Paging stopped. Responders see you are on it.' });
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'Not acknowledged.');
    }
    setPending(false);
  };

  return (
    <div className='cloudConsolePage'>
      <div className='cloudConsolePageHeader'>
        <div className='cloudConsoleStack cloudConsoleShrink'>
          <Text asChild textStyle='caption'>
            <div className='cloudConsoleRow cloudConsoleWrap'>
              <Badge variant={severityVariant[incident.severity]}>{incident.severity.toUpperCase()}</Badge>
              <Badge variant={statusVariant[incident.status]}>{statusLabels[incident.status]}</Badge>
              <span className='cloudConsoleMuted cloudConsoleNumeric'>{incident.id}</span>
            </div>
          </Text>
          <Heading as='h1' textStyle='title' className='cloudConsoleClamp'>{incident.title}</Heading>
          <Text textStyle='body-sm' className='cloudConsoleMuted cloudConsoleNumeric'>
            Started {dateTime.format(incident.startedAt)} · {incident.status === 'resolved' ? `lasted ${duration(elapsed)}` : `ongoing for ${duration(elapsed)}`}
          </Text>
        </div>
        <div className='cloudConsoleActions'>
          {incident.status === 'open' && (
            <Button variant='primary' appearance='ghost' size='sm' disabled={pending} onClick={acknowledge}>
              <Icon size='sm'><HandIcon /></Icon>
              {pending ? 'Taking…' : failure ? 'Try again' : 'Take it'}
            </Button>
          )}
          {incident.status !== 'resolved' && (
            <Button size='sm' variant={incident.status === 'open' ? 'secondary' : 'primary'} appearance='ghost' onClick={() => { setRound(round + 1); setResolving(true); }}>
              <Icon size='sm'><CircleCheckIcon /></Icon>
              Resolve…
            </Button>
          )}
        </div>
      </div>
      {failure && (
        <Alert variant='error' role='alert'>
          <AlertIcon><CircleAlertIcon /></AlertIcon>
          <AlertContent>
            <Text>Not acknowledged</Text>
            <Text textStyle='body-sm'>{failure} Paging continues until someone acknowledges.</Text>
          </AlertContent>
        </Alert>
      )}
      <div className='cloudConsoleIncidentLayout'>
        <Card size='sm' className='cloudConsoleCard'>
          <Heading as='h2' textStyle='label-lg'>Timeline</Heading>
          <Timeline entries={incident.timeline} />
          {incident.status !== 'resolved' && <NoteForm incident={incident} onUpdate={onUpdate} />}
        </Card>
        <Details incident={incident} onUpdate={onUpdate} />
      </div>
      <ResolveDialog key={round} incident={incident} open={resolving} onChangeOpen={setResolving} onUpdate={onUpdate} />
    </div>
  );
}

export function IncidentPage({ incidentId }: { incidentId: string }) {
  const { navigate } = useConsole();
  const { state, retry, update } = useResource('incidents');

  if (state.status === 'error') {
    return (
      <div className='cloudConsolePage'>
        <ErrorState title='The incident could not be loaded' message={state.message} onRetry={retry} />
      </div>
    );
  }

  if (state.status === 'loading') {
    return (
      <div className='cloudConsolePage' aria-busy='true'>
        <div className='cloudConsoleStack'>
          <Text textStyle='caption'><Skeleton>SEV1 · Acknowledged · INC-2041</Skeleton></Text>
          <Heading as='h1' textStyle='title'><Skeleton>Elevated latency on api-gateway</Skeleton></Heading>
          <Text textStyle='body-sm'><Skeleton>Started Dec 16, 10:24 · ongoing for 42 min</Skeleton></Text>
        </div>
        <div className='cloudConsoleIncidentLayout'>
          <Skeleton className='cloudConsoleBlockSkeleton' />
          <Skeleton className='cloudConsoleBlockSkeleton' />
        </div>
      </div>
    );
  }

  const incident = state.data.find((item) => item.id === incidentId);
  if (incident === undefined) {
    return (
      <div className='cloudConsolePage'>
        <div className='cloudConsolePanel'>
          <EmptyState
            icon={<FileQuestionIcon />}
            title='Incident not found'
            description='It may have been merged into another incident.'
            action={<Button size='sm' variant='secondary' appearance='ghost' onClick={() => navigate({ page: 'activity' })}>All activity</Button>}
          />
        </div>
      </div>
    );
  }

  return <IncidentBody incident={incident} onUpdate={update} />;
}
