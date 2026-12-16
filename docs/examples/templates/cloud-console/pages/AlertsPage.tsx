import { useId, useState, type FormEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Badge,
  Button,
  Card,
  Fieldset,
  FieldsetLegend,
  Heading,
  HelperText,
  Icon,
  Label,
  SelectOption,
  Skeleton,
  Switch,
  SwitchIndicator,
  SwitchInput,
  Table,
  TableBody,
  TableData,
  TableHead,
  TableHeading,
  TableRow,
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { BellOffIcon, BellPlusIcon, CircleAlertIcon, PencilIcon, PlusIcon, SearchIcon, Trash2Icon } from '@vega-ui/icons';
import { toIsoDate, type AlertRule, type Alerts, type Channel, type Metric, type Severity, type Silence } from '../data';
import { useConsole } from '../lib/context';
import { useResource } from '../lib/useResource';
import { ago, count, mediumDate } from '../format';
import { CloseButton, EmptyState, ErrorState, severityVariant } from '../parts/common';
import { CheckboxField, DateRangeInput, NumberInput, SelectField } from '../parts/fields';
import { Pager, pageOf } from '../parts/Pager';
import { ResponsiveDialog } from '../parts/ResponsiveDialog';

const PAGE_SIZE = 20;

const metrics: { id: Metric, label: string, unit: string, max: number }[] = [
  { id: 'cpu', label: 'CPU usage', unit: '%', max: 100 },
  { id: 'memory', label: 'Memory usage', unit: '%', max: 100 },
  { id: 'latency', label: 'p99 latency', unit: 'ms', max: 60_000 },
  { id: 'errors', label: 'Error rate', unit: '%', max: 100 },
  { id: 'disk', label: 'Disk usage', unit: '%', max: 100 },
  { id: 'restarts', label: 'Pod restarts', unit: 'per hour', max: 10_000 },
];

const channels: { id: Channel, label: string }[] = [
  { id: 'pager', label: 'Pager' },
  { id: 'chat', label: 'Team chat' },
  { id: 'email', label: 'Email' },
  { id: 'webhook', label: 'Webhook' },
];

const durations = ['1m', '5m', '10m', '15m', '30m'];

const metricOf = (id: Metric) => metrics.find((metric) => metric.id === id) ?? metrics[0];

const describeRule = (rule: AlertRule) => {
  const metric = metricOf(rule.metric);
  return `${metric.label} ${rule.condition} ${rule.threshold.toLocaleString('en-US')} ${metric.unit} for ${rule.duration}`;
};

const blankRule = (): AlertRule => ({
  id: `rule-new-${Date.now()}`,
  name: '',
  metric: 'cpu',
  condition: 'above',
  threshold: 85,
  duration: '5m',
  channels: ['chat'],
  severity: 'sev2',
  enabled: true,
  scope: 'All clusters',
  lastFiredAt: null,
});

interface RuleEditorProps {
  rule: AlertRule | null
  onClose(): void
  onSaved(alerts: Alerts): void
}

function RuleForm({ rule, onClose, onSaved }: { rule: AlertRule, onClose(): void, onSaved(alerts: Alerts): void }) {
  const { api, notify } = useConsole();
  const id = useId();
  const [draft, setDraft] = useState(rule);
  const [touched, setTouched] = useState(false);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');
  const metric = metricOf(draft.metric);
  const nameInvalid = touched && draft.name.trim() === '';
  const thresholdInvalid = Number.isNaN(draft.threshold) || draft.threshold < 0 || draft.threshold > metric.max;
  const channelsInvalid = touched && draft.channels.length === 0;
  const isNew = rule.name === '';

  const set = (patch: Partial<AlertRule>) => setDraft((current) => ({ ...current, ...patch }));

  const toggleChannel = (channel: Channel, checked: boolean) => {
    set({ channels: checked ? [...draft.channels, channel] : draft.channels.filter((item) => item !== channel) });
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (draft.name.trim() === '' || thresholdInvalid || draft.channels.length === 0) return;
    setPending(true);
    setFailure('');
    try {
      onSaved(await api.saveRule({ ...draft, name: draft.name.trim() }));
      notify({ tone: 'success', title: isNew ? 'Rule created' : 'Rule saved', description: describeRule(draft) });
      onClose();
    } catch (error) {
      setPending(false);
      setFailure(error instanceof Error ? error.message : 'The rule was not saved.');
    }
  };

  return (
    <form noValidate onSubmit={submit}>
      <div className='cloudConsoleDialogHeader'>
        <Heading id={`${id}-title`} as='h2' textStyle='title'>{isNew ? 'New alert rule' : 'Edit rule'}</Heading>
        <CloseButton type='button' label='Close' onClick={onClose} />
      </div>
      <div className='cloudConsoleDialogBody'>
        <div className='cloudConsoleField'>
          <Label size='sm' htmlFor={`${id}-name`}>Name</Label>
          <TextField size='sm'>
            <TextFieldInput id={`${id}-name`} value={draft.name} placeholder='High CPU on production' aria-invalid={nameInvalid || undefined} aria-describedby={nameInvalid ? `${id}-name-hint` : undefined} onChange={(event) => set({ name: event.target.value })} />
          </TextField>
          {nameInvalid && <HelperText id={`${id}-name-hint`} size='sm' invalid>Give the rule a name responders will recognize.</HelperText>}
        </div>
        <div className='cloudConsoleRuleCondition'>
          <div className='cloudConsoleField'>
            <Label size='sm' htmlFor={`${id}-metric`}>Metric</Label>
            <SelectField<Metric> id={`${id}-metric`} value={draft.metric} onChangeValue={(next) => { if (next !== null) set({ metric: next, threshold: Math.min(draft.threshold, metricOf(next).max) }); }} display={metric.label}>
              {metrics.map((item) => <SelectOption key={item.id} value={item.id}>{item.label}</SelectOption>)}
            </SelectField>
          </div>
          <div className='cloudConsoleField'>
            <Label size='sm' htmlFor={`${id}-condition`}>Condition</Label>
            <SelectField<'above' | 'below'> id={`${id}-condition`} value={draft.condition} onChangeValue={(next) => { if (next !== null) set({ condition: next }); }} display={draft.condition === 'above' ? 'Above' : 'Below'}>
              <SelectOption value='above'>Above</SelectOption>
              <SelectOption value='below'>Below</SelectOption>
            </SelectField>
          </div>
          <div className='cloudConsoleField'>
            <Label size='sm' htmlFor={`${id}-threshold`}>Threshold, {metric.unit}</Label>
            <NumberInput id={`${id}-threshold`} label='Threshold' min={0} max={metric.max} value={draft.threshold} onChangeValue={(value) => set({ threshold: value })} invalid={thresholdInvalid} describedBy={`${id}-threshold-hint`} />
          </div>
          <div className='cloudConsoleField'>
            <Label size='sm' htmlFor={`${id}-duration`}>For at least</Label>
            <SelectField<string> id={`${id}-duration`} value={draft.duration} onChangeValue={(next) => { if (next !== null) set({ duration: next }); }} display={draft.duration}>
              {durations.map((item) => <SelectOption key={item} value={item}>{item}</SelectOption>)}
            </SelectField>
          </div>
        </div>
        <HelperText id={`${id}-threshold-hint`} size='sm' invalid={thresholdInvalid}>
          {thresholdInvalid ? `Choose between 0 and ${metric.max.toLocaleString('en-US')} ${metric.unit}.` : `Fires when ${describeRule(draft).toLowerCase()}.`}
        </HelperText>
        <div className='cloudConsoleField'>
          <Label size='sm' htmlFor={`${id}-severity`}>Severity of the incident it opens</Label>
          <SelectField<Severity> id={`${id}-severity`} value={draft.severity} onChangeValue={(next) => { if (next !== null) set({ severity: next }); }} display={draft.severity.toUpperCase()}>
            <SelectOption value='sev1'>SEV1 · page immediately</SelectOption>
            <SelectOption value='sev2'>SEV2 · page during work hours</SelectOption>
            <SelectOption value='sev3'>SEV3 · notify only</SelectOption>
          </SelectField>
        </div>
        <Fieldset className='cloudConsoleFieldset' aria-describedby={channelsInvalid ? `${id}-channels-hint` : undefined}>
          <FieldsetLegend className='cloudConsoleLegendText'>Notify</FieldsetLegend>
          <div className='cloudConsoleZonePicks'>
            {channels.map((channel) => (
              <CheckboxField key={channel.id} checked={draft.channels.includes(channel.id)} aria-invalid={channelsInvalid || undefined} onChange={(event) => toggleChannel(channel.id, event.currentTarget.checked)}>
                {channel.label}
              </CheckboxField>
            ))}
          </div>
          {channelsInvalid && <HelperText id={`${id}-channels-hint`} size='sm' invalid>Pick at least one channel.</HelperText>}
        </Fieldset>
        {failure && (
          <Alert variant='error' role='alert'>
            <AlertIcon><CircleAlertIcon /></AlertIcon>
            <AlertContent>
              <Text>Rule not saved</Text>
              <Text textStyle='body-sm'>{failure}</Text>
            </AlertContent>
          </Alert>
        )}
      </div>
      <div className='cloudConsoleDialogFooter'>
        <Button type='button' size='sm' variant='secondary' appearance='ghost' onClick={onClose}>Cancel</Button>
        <Button type='submit' size='sm' disabled={pending}>{pending ? 'Saving…' : failure ? 'Try again' : isNew ? 'Create rule' : 'Save rule'}</Button>
      </div>
    </form>
  );
}

function RuleEditor({ rule, onClose, onSaved }: RuleEditorProps) {
  const [shown, setShown] = useState(rule);
  if (rule !== null && rule !== shown) setShown(rule);
  const current = rule ?? shown;

  return (
    <ResponsiveDialog open={rule !== null} onChangeOpen={(open) => { if (!open) onClose(); }} aria-label={current?.name || 'New alert rule'} className='cloudConsoleDialogWide'>
        {current && <RuleForm key={current.id} rule={current} onClose={onClose} onSaved={onSaved} />}
    </ResponsiveDialog>
  );
}

interface RulesProps {
  alerts: Alerts
  onEdit(rule: AlertRule): void
  onUpdate(alerts: Alerts): void
}

function Rules({ alerts, onEdit, onUpdate }: RulesProps) {
  const { api } = useConsole();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const text = query.trim().toLowerCase();
  const filtered = alerts.rules.filter((rule) => text === '' || rule.name.toLowerCase().includes(text) || rule.scope.toLowerCase().includes(text));
  const current = Math.min(page, Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)));
  const rows = pageOf(filtered, current, PAGE_SIZE);

  const toggle = async (rule: AlertRule, enabled: boolean) => {
    onUpdate({ ...alerts, rules: alerts.rules.map((item) => (item.id === rule.id ? { ...item, enabled } : item)) });
    onUpdate(await api.toggleRule(rule.id, enabled));
  };

  if (alerts.rules.length === 0) {
    return (
      <div className='cloudConsolePanel'>
        <EmptyState
          icon={<BellPlusIcon />}
          title='No alert rules'
          description='Rules watch a metric and open an incident when it crosses a threshold.'
          action={<Button variant='primary' appearance='ghost' size='sm' onClick={() => onEdit(blankRule())}><Icon size='sm'><PlusIcon /></Icon>New rule</Button>}
        />
      </div>
    );
  }

  return (
    <>
      <TextField size='sm' className='cloudConsoleToolbarSearch cloudConsoleSearchWide'>
        <Icon size='sm' className='cloudConsoleFieldIcon'><SearchIcon /></Icon>
        <TextFieldInput type='search' aria-label='Search rules' placeholder='Search rules by name or cluster' value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
      </TextField>
      {filtered.length === 0 && <Text textStyle='body-sm' className='cloudConsoleMuted cloudConsoleCenter'>No rules match “{query}”.</Text>}
      {filtered.length > 0 && (
        <div className='cloudConsoleTableScroll' role='region' aria-label='Alert rules' tabIndex={0}>
          <Table className='cloudConsoleTable'>
            <TableHead>
              <TableRow>
                <TableHeading scope='col' className='cloudConsoleSwitchColumn'><span className='cloudConsoleVisuallyHidden'>Enabled</span></TableHeading>
                <TableHeading scope='col'>Rule</TableHeading>
                <TableHeading scope='col'>Severity</TableHeading>
                <TableHeading scope='col' className='cloudConsoleHideTablet'>Last fired</TableHeading>
                <TableHeading scope='col' className='cloudConsoleMenuColumn'><span className='cloudConsoleVisuallyHidden'>Edit</span></TableHeading>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((rule) => (
                <TableRow key={rule.id} data-disabled={!rule.enabled || undefined} className='cloudConsoleRuleRow'>
                  <TableData>
                    <Switch size='sm'>
                      <SwitchInput aria-label={`${rule.name} enabled`} checked={rule.enabled} onChange={(event) => toggle(rule, event.currentTarget.checked)} />
                      <SwitchIndicator />
                    </Switch>
                  </TableData>
                  <TableData className='cloudConsoleNameColumn'>
                    <div className='cloudConsoleStack'>
                      <Text textStyle='label-sm' className='cloudConsoleClamp'>{rule.name}</Text>
                      <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleTruncate'>{describeRule(rule)} · {rule.scope}</Text>
                    </div>
                  </TableData>
                  <TableData><Badge variant={severityVariant[rule.severity]}>{rule.severity.toUpperCase()}</Badge></TableData>
                  <TableData className='cloudConsoleHideTablet cloudConsoleMuted cloudConsoleNoWrap'>{rule.lastFiredAt === null ? 'Never' : ago(rule.lastFiredAt)}</TableData>
                  <TableData>
                    <Button square size='sm' variant='secondary' appearance='transparent' aria-label={`Edit ${rule.name}`} onClick={() => onEdit(rule)}>
                      <Icon size='sm'><PencilIcon /></Icon>
                    </Button>
                  </TableData>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {filtered.length > PAGE_SIZE && <Pager label='Rule pages' page={current} pageSize={PAGE_SIZE} total={filtered.length} onChangePage={setPage} />}
    </>
  );
}

function SilenceForm({ alerts, onUpdate }: { alerts: Alerts, onUpdate(alerts: Alerts): void }) {
  const { api, notify } = useConsole();
  const id = useId();
  const today = toIsoDate(Date.now());
  const [matcher, setMatcher] = useState('');
  const [range, setRange] = useState<[string, string]>(['', '']);
  const [comment, setComment] = useState('');
  const [touched, setTouched] = useState(false);
  const [pending, setPending] = useState(false);
  const matcherInvalid = touched && !/^[a-z]+=\S+/.test(matcher.trim());
  const rangeInvalid = touched && (range[0] === '' || range[1] === '');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (!/^[a-z]+=\S+/.test(matcher.trim()) || range[0] === '' || range[1] === '') return;
    setPending(true);
    const silence: Silence = { id: `silence-${Date.now()}`, matcher: matcher.trim(), start: range[0], end: range[1], comment: comment.trim(), createdBy: api.you.name };
    onUpdate(await api.addSilence(silence));
    notify({ tone: 'success', title: 'Silence added', description: `${silence.matcher} until ${mediumDate.format(new Date(`${silence.end}T00:00`))}` });
    setPending(false);
    setTouched(false);
    setMatcher('');
    setRange(['', '']);
    setComment('');
  };

  return (
    <Card size='sm' className='cloudConsoleCard'>
      <Heading as='h2' textStyle='label-lg'>New silence</Heading>
      <form noValidate onSubmit={submit} className='cloudConsoleSilenceForm'>
        <div className='cloudConsoleField'>
          <Label size='sm' htmlFor={`${id}-matcher`}>Matches</Label>
          <TextField size='sm'>
            <TextFieldInput id={`${id}-matcher`} className='cloudConsoleMono' value={matcher} placeholder='cluster=staging-web' spellCheck={false} aria-invalid={matcherInvalid || undefined} aria-describedby={`${id}-matcher-hint`} onChange={(event) => setMatcher(event.target.value)} />
          </TextField>
          <HelperText id={`${id}-matcher-hint`} size='sm' invalid={matcherInvalid}>{matcherInvalid ? 'Use label=value, for example cluster=staging-web.' : `${count.format(alerts.rules.length)} rules can match.`}</HelperText>
        </div>
        <div className='cloudConsoleField'>
          <Label size='sm' htmlFor={`${id}-range`}>Active</Label>
          <DateRangeInput id={`${id}-range`} label='Silence dates' min={today} value={range} onChangeValue={setRange} invalid={rangeInvalid} describedBy={`${id}-range-hint`} placeholder='mm/dd/yyyy – mm/dd/yyyy' />
          <HelperText id={`${id}-range-hint`} size='sm' invalid={rangeInvalid}>{rangeInvalid ? 'Choose a start and an end date.' : 'Starts and ends at midnight UTC.'}</HelperText>
        </div>
        <div className='cloudConsoleField cloudConsoleFieldWide'>
          <Label size='sm' htmlFor={`${id}-comment`}>Reason</Label>
          <TextField size='sm'>
            <TextFieldInput id={`${id}-comment`} value={comment} placeholder='Planned load test' onChange={(event) => setComment(event.target.value)} />
          </TextField>
        </div>
        <div className='cloudConsoleFieldWide'>
          <Button type='submit' size='sm' variant='secondary' appearance='ghost' disabled={pending}>
            <Icon size='sm'><BellOffIcon /></Icon>
            {pending ? 'Adding…' : 'Add silence'}
          </Button>
        </div>
      </form>
    </Card>
  );
}

function Silences({ alerts, onUpdate }: { alerts: Alerts, onUpdate(alerts: Alerts): void }) {
  const { api } = useConsole();

  const remove = async (silence: Silence) => {
    onUpdate(await api.removeSilence(silence.id));
  };

  return (
    <div className='cloudConsoleSilences'>
      <SilenceForm alerts={alerts} onUpdate={onUpdate} />
      <Card size='sm' className='cloudConsoleCard'>
        <Heading as='h2' textStyle='label-lg'>Active silences</Heading>
        {alerts.silences.length === 0 && <Text textStyle='body-sm' className='cloudConsoleMuted'>Nothing is silenced. Every rule notifies as configured.</Text>}
        <ul className='cloudConsoleSilenceList'>
          {alerts.silences.map((silence) => (
            <li key={silence.id} className='cloudConsoleSilence'>
              <div className='cloudConsoleStack cloudConsoleShrink'>
                <Text textStyle='label-sm' className='cloudConsoleMono cloudConsoleBreak'>{silence.matcher}</Text>
                <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleBreak'>
                  {mediumDate.format(new Date(`${silence.start}T00:00`))} – {mediumDate.format(new Date(`${silence.end}T00:00`))} · {silence.createdBy}{silence.comment ? ` · ${silence.comment}` : ''}
                </Text>
              </div>
              <Button square size='sm' variant='secondary' appearance='transparent' aria-label={`End silence ${silence.matcher}`} onClick={() => remove(silence)}>
                <Icon size='sm'><Trash2Icon /></Icon>
              </Button>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

export function AlertSettings({ section, intent }: { section: 'rules' | 'silences', intent?: string }) {
  const { state, retry, update } = useResource('alerts');
  const [editing, setEditing] = useState<AlertRule | null>(() => (intent === 'new-rule' ? blankRule() : null));

  const alerts = state.status === 'ready' ? state.data : null;
  const enabled = alerts?.rules.filter((rule) => rule.enabled).length ?? 0;

  return (
    <>
      {section === 'rules' && (
        <div className='cloudConsoleSpread'>
          <Text textStyle='body-sm' className='cloudConsoleMuted'>{alerts === null ? 'Loading…' : `${count.format(enabled)} of ${count.format(alerts.rules.length)} rules on`}</Text>
          <Button variant='primary' appearance='ghost' size='sm' onClick={() => setEditing(blankRule())}>
            <Icon size='sm'><PlusIcon /></Icon>
            New rule
          </Button>
        </div>
      )}
      {state.status === 'error' && <ErrorState title='Alert rules could not be loaded' message={state.message} onRetry={retry} />}
      {state.status === 'loading' && (
        <div className='cloudConsoleTableScroll' aria-busy='true'>
          <Table className='cloudConsoleTable'>
            <TableBody>
              {Array.from({ length: 6 }, (_, index) => (
                <TableRow key={index}>
                  <TableData className='cloudConsoleSwitchColumn'><Skeleton>on</Skeleton></TableData>
                  <TableData><div className='cloudConsoleStack'><Text textStyle='label-sm'><Skeleton>High CPU on production</Skeleton></Text><Text textStyle='caption'><Skeleton>CPU usage above 85 % for 5m · All clusters</Skeleton></Text></div></TableData>
                  <TableData><Skeleton>SEV2</Skeleton></TableData>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {alerts !== null && section === 'rules' && <Rules alerts={alerts} onEdit={setEditing} onUpdate={update} />}
      {alerts !== null && section === 'silences' && <Silences alerts={alerts} onUpdate={update} />}
      <RuleEditor rule={editing} onClose={() => setEditing(null)} onSaved={update} />
    </>
  );
}
