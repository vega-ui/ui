import { useId, useState, type FormEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Checkbox,
  CheckboxCheckedIcon,
  CheckboxIndicator,
  CheckboxInput,
  Fieldset,
  FieldsetLegend,
  HelperText,
  Label,
  Separator,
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
} from '@vega-ui/react';
import { BellOffIcon, CheckIcon } from '@vega-ui/icons';
import { notificationEvents, type Channel, type NotificationSettings } from '../data';
import { useWorkspace } from '../lib/context';
import { useResource } from '../lib/useResource';
import { LoadError, PageHeader, Panel, SaveBar } from '../parts/common';
import { DateTimeInput, TimeInput } from '../parts/DateTimeInputs';

const channels: { id: Channel, label: string }[] = [
  { id: 'email', label: 'Email' },
  { id: 'push', label: 'Push' },
  { id: 'inApp', label: 'In-app' },
];

const groups = [
  { id: 'activity', label: 'Activity', description: 'What happens in projects you are part of.' },
  { id: 'account', label: 'Account', description: 'Billing, security and news about the product.' },
];

const placeholderSettings: NotificationSettings = {
  channels: {},
  paused: false,
  pausedUntil: '',
  quietHours: false,
  quietFrom: '22:00',
  quietTo: '07:00',
};

const nowLocal = () => {
  const now = new Date();
  now.setSeconds(0, 0);
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 16);
};

const formatUntil = (value: string) => {
  if (value === '') return 'you turn them back on';
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
};

interface SwitchRowProps {
  id: string
  label: string
  description: string
  checked: boolean
  disabled?: boolean
  onChange(checked: boolean): void
}

function SwitchRow({ id, label, description, checked, disabled, onChange }: SwitchRowProps) {
  return (
    <div className='workspaceSettingRow'>
      <div className='workspaceStack'>
        <Label size='sm' htmlFor={id}>{label}</Label>
        <Text id={`${id}-description`} textStyle='caption' className='workspaceMuted'>{description}</Text>
      </div>
      <Switch size='sm'>
        <SwitchInput id={id} checked={checked} disabled={disabled} aria-describedby={`${id}-description`} onChange={(event) => onChange(event.target.checked)} />
        <SwitchIndicator />
      </Switch>
    </div>
  );
}

interface MatrixProps {
  group: typeof groups[number]
  settings: NotificationSettings
  loading: boolean
  onToggle(eventId: string, channel: Channel, checked: boolean): void
}

function ChannelMatrix({ group, settings, loading, onToggle }: MatrixProps) {
  const descriptionId = useId();
  const events = notificationEvents.filter((item) => item.group === group.id);

  return (
    <Fieldset aria-describedby={descriptionId} disabled={loading || settings.paused} className='workspaceMatrixGroup'>
      <FieldsetLegend className='workspaceLegend'>{group.label}</FieldsetLegend>
      <Text id={descriptionId} textStyle='caption' className='workspaceMuted workspaceMatrixNote'>{group.description}</Text>
      <Skeleton asChild loading={loading}>
        <div className='workspaceTableFrame'>
          <Table className='workspaceTable workspaceMatrix'>
            <TableHead>
              <TableRow>
                <TableHeading scope='col'>Event</TableHeading>
                {channels.map((channel) => <TableHeading key={channel.id} scope='col' className='workspaceMatrixColumn'>{channel.label}</TableHeading>)}
              </TableRow>
            </TableHead>
            <TableBody>
              {events.map((item) => (
                <TableRow key={item.id}>
                  <TableHeading scope='row'>
                    <span className='workspaceStack'>
                      <Text textStyle='label'>{item.label}</Text>
                      <Text textStyle='caption' className='workspaceMuted'>{item.description}</Text>
                    </span>
                  </TableHeading>
                  {channels.map((channel) => (
                    <TableData key={channel.id} className='workspaceMatrixCell'>
                      <Checkbox size='sm'>
                        <CheckboxInput
                          aria-label={`${item.label}: ${channel.label}`}
                          checked={(settings.channels[item.id] ?? []).includes(channel.id)}
                          onChange={(event) => onToggle(item.id, channel.id, event.target.checked)}
                        />
                        <CheckboxIndicator>
                          <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
                        </CheckboxIndicator>
                      </Checkbox>
                    </TableData>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Skeleton>
    </Fieldset>
  );
}

interface NotificationsFormProps {
  initial: NotificationSettings
  loading: boolean
  onSaved(settings: NotificationSettings): void
}

function NotificationsForm({ initial, loading, onSaved }: NotificationsFormProps) {
  const { api, notify } = useWorkspace();
  const id = useId();
  const [saved, setSaved] = useState(initial);
  const [settings, setSettings] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [revision, setRevision] = useState(0);
  const dirty = JSON.stringify(settings) !== JSON.stringify(saved);
  const quietInvalid = settings.quietHours && settings.quietFrom === settings.quietTo;

  const change = (patch: Partial<NotificationSettings>) => setSettings({ ...settings, ...patch });

  const toggle = (eventId: string, channel: Channel, checked: boolean) => {
    const current = (settings.channels[eventId] ?? []).filter((item) => item !== channel);
    change({ channels: { ...settings.channels, [eventId]: checked ? [...current, channel] : current } });
  };

  const save = async () => {
    setSaving(true);
    try {
      const next = await api.saveNotifications(settings);
      setSaved(next);
      onSaved(next);
      notify({ tone: 'success', title: 'Notification settings saved' });
    } catch (error) {
      notify({ tone: 'error', title: 'Settings not saved', description: error instanceof Error ? error.message : undefined, action: { label: 'Try again', onAction: save } });
    }
    setSaving(false);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (quietInvalid) return;
    save();
  };

  const discard = () => {
    setSettings(saved);
    setRevision(revision + 1);
  };

  return (
    <form noValidate onSubmit={submit} className='workspaceSections' aria-busy={loading || undefined} key={revision}>
      <Panel title='Pause notifications' description='Stop everything for a while, like during a holiday.'>
        <div className='workspaceSettingList'>
          <SwitchRow
            id={`${id}-paused`}
            label='Pause all notifications'
            description='Security alerts still reach you by email.'
            checked={settings.paused}
            disabled={loading}
            onChange={(paused) => change({ paused })}
          />
          <div className='workspaceField workspaceInset'>
            <Label size='sm' htmlFor={`${id}-until`}>Until</Label>
            <Skeleton asChild loading={loading}>
              <div className='workspaceNarrowField'>
                <DateTimeInput
                  id={`${id}-until`}
                  value={settings.pausedUntil}
                  min={nowLocal()}
                  disabled={!settings.paused}
                  describedBy={`${id}-until-hint`}
                  pickerLabel='Choose when notifications resume'
                  onChangeValue={(pausedUntil) => change({ pausedUntil })}
                />
              </div>
            </Skeleton>
            <HelperText id={`${id}-until-hint`}>Leave empty to pause until you turn them back on.</HelperText>
          </div>
        </div>
      </Panel>

      <Panel title='Channels' description='Choose where each kind of update reaches you.'>
        {settings.paused && (
          <Alert variant='info'>
            <AlertIcon><BellOffIcon /></AlertIcon>
            <AlertContent>
              <Text textStyle='body-sm'>Paused until {formatUntil(settings.pausedUntil)}. These choices apply again after that.</Text>
            </AlertContent>
          </Alert>
        )}
        {groups.map((group) => <ChannelMatrix key={group.id} group={group} settings={settings} loading={loading} onToggle={toggle} />)}
      </Panel>

      <Panel title='Quiet hours' description='Hold push notifications overnight. Email is not affected.'>
        <div className='workspaceSettingList'>
          <SwitchRow
            id={`${id}-quiet`}
            label='Use quiet hours'
            description='Every day, in your profile time zone.'
            checked={settings.quietHours}
            disabled={loading}
            onChange={(quietHours) => change({ quietHours })}
          />
          <Separator />
          <div className='workspaceTimeRow'>
            <div className='workspaceField'>
              <Label size='sm' htmlFor={`${id}-from`}>From</Label>
              <Skeleton asChild loading={loading}>
                <div>
                  <TimeInput id={`${id}-from`} value={settings.quietFrom} disabled={!settings.quietHours} pickerLabel='Choose start of quiet hours' onChangeValue={(quietFrom) => change({ quietFrom })} />
                </div>
              </Skeleton>
            </div>
            <div className='workspaceField'>
              <Label size='sm' htmlFor={`${id}-to`}>To</Label>
              <Skeleton asChild loading={loading}>
                <div>
                  <TimeInput id={`${id}-to`} value={settings.quietTo} disabled={!settings.quietHours} pickerLabel='Choose end of quiet hours' onChangeValue={(quietTo) => change({ quietTo })} />
                </div>
              </Skeleton>
            </div>
          </div>
          {quietInvalid && <HelperText invalid role='alert'>Start and end are the same. Pick a range of at least 15 minutes.</HelperText>}
        </div>
      </Panel>

      <SaveBar dirty={dirty} saving={saving} onDiscard={discard} />
    </form>
  );
}

export function NotificationsPage() {
  const { state, retry, update } = useResource('notifications');

  return (
    <>
      <PageHeader title='Notifications' description='Decide what reaches you, where, and when.' />
      {state.status === 'error' && <LoadError title='Could not load notification settings' message={state.message} onRetry={retry} />}
      {state.status !== 'error' && (
        <NotificationsForm
          key={state.status}
          initial={state.status === 'ready' ? state.data : placeholderSettings}
          loading={state.status === 'loading'}
          onSaved={update}
        />
      )}
    </>
  );
}
