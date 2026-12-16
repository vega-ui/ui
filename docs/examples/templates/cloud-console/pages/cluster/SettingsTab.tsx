import { useId, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Button,
  Card,
  Fieldset,
  FieldsetLegend,
  HelperText,
  Icon,
  Label,
  SelectOption,
  Slider,
  SliderRange,
  SliderThumb,
  SliderThumbIndicator,
  SliderThumbInput,
  SliderTrack,
  Switch,
  SwitchIndicator,
  SwitchInput,
  Text,
  TextField,
  TextFieldInput,
  Token,
  TokenGroup,
  TokenList,
  TokenRemove,
} from '@vega-ui/react';
import { CircleAlertIcon, Trash2Icon, XIcon } from '@vega-ui/icons';
import { weekdays, type Cluster, type Weekday } from '../../data';
import { useConsole } from '../../lib/context';
import { useConsoleDispatch } from '../../lib/store';
import { useClusterActions } from '../../lib/useClusterActions';
import { CardHeader } from '../../parts/common';
import { NumberInput, SelectField, TimeInput } from '../../parts/fields';
import { DeleteDialog } from '../clusters/DeleteDialog';

const LABEL_PATTERN = /^[a-z0-9]([a-z0-9-.]{0,38}[a-z0-9])?=[\p{L}\p{N}]([\p{L}\p{N}\-_.]{0,62})?$/u;
const windowHours = [2, 4, 6, 8];
const NODE_LIMIT = 5_000;

const sameSettings = (left: Cluster, right: Cluster) => (
  JSON.stringify([left.autoscaling, left.maintenance, left.labels]) === JSON.stringify([right.autoscaling, right.maintenance, right.labels])
);

export function SettingsTab({ cluster }: { cluster: Cluster }) {
  const { api, navigate, notify } = useConsole();
  const dispatch = useConsoleDispatch();
  const actions = useClusterActions();
  const id = useId();
  const [draft, setDraft] = useState(cluster);
  const [label, setLabel] = useState('');
  const [labelError, setLabelError] = useState('');
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');
  const [deleting, setDeleting] = useState(false);

  const scaling = draft.autoscaling;
  const minInvalid = Number.isNaN(scaling.min) || scaling.min < 1 || scaling.min > NODE_LIMIT;
  const maxInvalid = Number.isNaN(scaling.max) || scaling.max < scaling.min || scaling.max > NODE_LIMIT;
  const startInvalid = draft.maintenance.start === '';
  const invalid = (scaling.enabled && (minInvalid || maxInvalid)) || startInvalid;
  const dirty = !sameSettings(draft, cluster);

  const setScaling = (patch: Partial<Cluster['autoscaling']>) => setDraft((current) => ({ ...current, autoscaling: { ...current.autoscaling, ...patch } }));
  const setMaintenance = (patch: Partial<Cluster['maintenance']>) => setDraft((current) => ({ ...current, maintenance: { ...current.maintenance, ...patch } }));

  const addLabel = () => {
    const value = label.trim();
    if (value === '') return;
    if (!LABEL_PATTERN.test(value)) {
      setLabelError('Use key=value, for example team=payments. Keys are lowercase letters, digits and dashes.');
      return;
    }
    if (draft.labels.includes(value)) {
      setLabelError('This label is already on the cluster.');
      return;
    }
    setDraft((current) => ({ ...current, labels: [...current.labels, value] }));
    setLabel('');
    setLabelError('');
  };

  const onLabelKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    addLabel();
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (invalid || !dirty) return;
    setPending(true);
    setFailure('');
    try {
      await api.saveSettings(draft);
      dispatch({ type: 'update-cluster', cluster: draft });
      setPending(false);
      notify({ tone: 'success', title: 'Settings saved', description: `${cluster.name} picks them up within a minute.` });
    } catch (error) {
      setPending(false);
      setFailure(error instanceof Error ? error.message : 'Settings were not saved.');
    }
  };

  const remove = async (clusters: Cluster[]) => {
    await actions.remove(clusters);
    navigate({ page: 'services', filter: 'clusters' });
  };

  return (
    <div className='cloudConsoleSettings'>
      <form noValidate onSubmit={submit} className='cloudConsoleSettingsForm'>
        <Card size='sm' className='cloudConsoleCard'>
          <div className='cloudConsoleSpread'>
            <CardHeader title='Autoscaling' description='Adds nodes when pods wait for capacity, removes them when load stays low.' />
            <Switch size='sm' className='cloudConsoleNoShrink'>
              <SwitchInput aria-label='Autoscaling' checked={scaling.enabled} onChange={(event) => setScaling({ enabled: event.currentTarget.checked })} />
              <SwitchIndicator />
            </Switch>
          </div>
          <Fieldset disabled={!scaling.enabled} className='cloudConsoleFieldGrid'>
            <FieldsetLegend className='cloudConsoleVisuallyHidden'>Autoscaling limits</FieldsetLegend>
            <div className='cloudConsoleField'>
              <Label size='sm' htmlFor={`${id}-min`}>Minimum nodes</Label>
              <NumberInput id={`${id}-min`} label='Minimum nodes' min={1} max={NODE_LIMIT} value={scaling.min} onChangeValue={(value) => setScaling({ min: value })} invalid={scaling.enabled && minInvalid} describedBy={`${id}-min-hint`} />
              <HelperText id={`${id}-min-hint`} size='sm' invalid={scaling.enabled && minInvalid}>{minInvalid ? `Between 1 and ${NODE_LIMIT.toLocaleString('en-US')}.` : 'Never fewer than this.'}</HelperText>
            </div>
            <div className='cloudConsoleField'>
              <Label size='sm' htmlFor={`${id}-max`}>Maximum nodes</Label>
              <NumberInput id={`${id}-max`} label='Maximum nodes' min={1} max={NODE_LIMIT} value={scaling.max} onChangeValue={(value) => setScaling({ max: value })} invalid={scaling.enabled && maxInvalid} describedBy={`${id}-max-hint`} />
              <HelperText id={`${id}-max-hint`} size='sm' invalid={scaling.enabled && maxInvalid}>{maxInvalid ? 'At least the minimum.' : 'Caps cost during spikes.'}</HelperText>
            </div>
            <div className='cloudConsoleField cloudConsoleFieldWide'>
              <div className='cloudConsoleSpread'>
                <Label size='sm' id={`${id}-target`}>Target CPU</Label>
                <Text textStyle='label-sm' className='cloudConsoleNumeric'>{scaling.targetCpu}%</Text>
              </div>
              <Slider size='sm' min={30} max={90} step={5} value={scaling.targetCpu} onChangeValue={(value) => setScaling({ targetCpu: value as number })}>
                <SliderTrack><SliderRange /></SliderTrack>
                <SliderThumb>
                  <SliderThumbInput aria-labelledby={`${id}-target`} aria-valuetext={`${scaling.targetCpu}%`} />
                  <SliderThumbIndicator />
                </SliderThumb>
              </Slider>
              <HelperText size='sm'>Lower keeps headroom for spikes, higher packs nodes tighter.</HelperText>
            </div>
          </Fieldset>
        </Card>

        <Card size='sm' className='cloudConsoleCard'>
          <CardHeader title='Maintenance window' description='Version patches and node replacements run only inside this window.' />
          <div className='cloudConsoleFieldGrid cloudConsoleFieldGridThree'>
            <div className='cloudConsoleField'>
              <Label size='sm' htmlFor={`${id}-day`}>Day</Label>
              <SelectField<Weekday> id={`${id}-day`} value={draft.maintenance.day} onChangeValue={(day) => { if (day !== null) setMaintenance({ day }); }} display={weekdays.find((day) => day.id === draft.maintenance.day)?.label}>
                {weekdays.map((day) => <SelectOption key={day.id} value={day.id}>{day.label}</SelectOption>)}
              </SelectField>
            </div>
            <div className='cloudConsoleField'>
              <Label size='sm' htmlFor={`${id}-start`}>Starts at (UTC)</Label>
              <TimeInput id={`${id}-start`} label='Start time' step={1800} value={draft.maintenance.start} onChangeValue={(start) => setMaintenance({ start })} aria-invalid={startInvalid || undefined} describedBy={startInvalid ? `${id}-start-hint` : undefined} />
              {startInvalid && <HelperText id={`${id}-start-hint`} size='sm' invalid>Enter a start time.</HelperText>}
            </div>
            <div className='cloudConsoleField'>
              <Label size='sm' htmlFor={`${id}-hours`}>Length</Label>
              <SelectField<number> id={`${id}-hours`} value={draft.maintenance.hours} onChangeValue={(hours) => { if (hours !== null) setMaintenance({ hours }); }} display={`${draft.maintenance.hours} hours`}>
                {windowHours.map((hours) => <SelectOption key={hours} value={hours}>{hours} hours</SelectOption>)}
              </SelectField>
            </div>
          </div>
        </Card>

        <Card size='sm' className='cloudConsoleCard'>
          <CardHeader title='Labels' description='Used by alert rules, cost reports and access policies.' />
          {draft.labels.length > 0 && (
            <TokenGroup aria-label='Cluster labels' size='sm'>
              <TokenList className='cloudConsoleTokenList'>
                {draft.labels.map((item) => (
                  <Token key={item} value={item} className='cloudConsoleToken'>
                    <span className='cloudConsoleTruncate'>{item}</span>
                    <TokenRemove aria-label={`Remove ${item}`} onClick={() => setDraft((current) => ({ ...current, labels: current.labels.filter((value) => value !== item) }))}>
                      <Icon><XIcon strokeWidth={2.5} /></Icon>
                    </TokenRemove>
                  </Token>
                ))}
              </TokenList>
            </TokenGroup>
          )}
          <div className='cloudConsoleField'>
            <Label size='sm' htmlFor={`${id}-label`}>Add label</Label>
            <div className='cloudConsoleInline'>
              <TextField size='sm' className='cloudConsoleGrow'>
                <TextFieldInput id={`${id}-label`} placeholder='team=payments' value={label} aria-invalid={labelError !== '' || undefined} aria-describedby={`${id}-label-hint`} onChange={(event) => { setLabel(event.target.value); setLabelError(''); }} onKeyDown={onLabelKey} />
              </TextField>
              <Button type='button' size='sm' variant='secondary' appearance='ghost' onClick={addLabel} disabled={label.trim() === ''}>Add</Button>
            </div>
            <HelperText id={`${id}-label-hint`} size='sm' invalid={labelError !== ''}>{labelError || 'Press Enter to add. Values may use any language.'}</HelperText>
          </div>
        </Card>

        {failure && (
          <Alert variant='error' role='alert'>
            <AlertIcon><CircleAlertIcon /></AlertIcon>
            <AlertContent>
              <Text>Settings not saved</Text>
              <Text textStyle='body-sm'>{failure}</Text>
            </AlertContent>
          </Alert>
        )}

        <div className='cloudConsoleSaveBar'>
          <Text textStyle='caption' className='cloudConsoleMuted' role='status'>{dirty ? 'Unsaved changes' : 'All changes saved'}</Text>
          <div className='cloudConsoleActions'>
            <Button type='button' size='sm' variant='secondary' appearance='ghost' disabled={!dirty || pending} onClick={() => { setDraft(cluster); setFailure(''); }}>Discard</Button>
            <Button variant='primary' appearance='ghost' type='submit' size='sm' disabled={!dirty || invalid || pending}>{pending ? 'Saving…' : failure ? 'Try again' : 'Save changes'}</Button>
          </div>
        </div>
      </form>

      <Card size='sm' className='cloudConsoleCard'>
        <div className='cloudConsoleSpread cloudConsoleWrap'>
          <CardHeader title='Delete cluster' description={`Stops all ${cluster.nodeCount.toLocaleString('en-US')} nodes and deletes volumes and snapshots. This cannot be undone.`} />
          <Button size='sm' variant='secondary' appearance='transparent' className='cloudConsoleDangerText' onClick={() => setDeleting(true)}>
            <Icon size='sm'><Trash2Icon /></Icon>
            Delete cluster…
          </Button>
        </div>
      </Card>
      <DeleteDialog clusters={[cluster]} confirmName open={deleting} onChangeOpen={setDeleting} onDelete={remove} />
    </div>
  );
}
