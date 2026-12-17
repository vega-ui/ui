import { useId, useState } from 'react';
import { Button, Card, HelperText, Icon, Label, SelectOption, Text, TextField, TextFieldInput } from '@vega-ui/react';
import { PlusIcon, Trash2Icon } from '@vega-ui/icons';
import type { ConfigTabProps, Origin, OriginKind } from '../../cdn';
import { regions } from '../../data';
import { percent } from '../../format';
import { CardHeader } from '../../parts/common';
import { ReorderHandle, SliderField, SwitchRow, moveItem, useDragReorder } from '../../parts/controls';
import { NumberInput, SelectField } from '../../parts/fields';

const kindLabels: Record<OriginKind, string> = { service: 'Cluster service', bucket: 'Storage bucket', url: 'Custom URL' };

const MAX_ORIGINS = 6;

interface OriginCardProps {
  origin: Origin
  share: number
  canRemove: boolean
  onChange(patch: Partial<Origin>): void
  onRemove(): void
}

function OriginCard({ origin, share, canRemove, onChange, onRemove }: OriginCardProps) {
  const id = useId();
  const addressInvalid = origin.address.trim() === '';

  return (
    <Card size='sm' className='cloudConsoleCard' aria-labelledby={`${id}-title`}>
      <div className='cloudConsoleSpread'>
        <div className='cloudConsoleStack cloudConsoleShrink'>
          <Text id={`${id}-title`} textStyle='label'>{origin.name}</Text>
          <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>{kindLabels[origin.kind]} · receives {percent.format(share)} of misses</Text>
        </div>
        <Button type='button' size='sm' variant='secondary' appearance='transparent' disabled={!canRemove} onClick={onRemove}>
          <Icon size='sm'><Trash2Icon /></Icon>
          Remove
        </Button>
      </div>
      <div className='cloudConsoleFieldGrid'>
        <div className='cloudConsoleField'>
          <Label size='sm' htmlFor={`${id}-kind`}>Type</Label>
          <SelectField<OriginKind> id={`${id}-kind`} value={origin.kind} onChangeValue={(kind) => kind && onChange({ kind })} display={kindLabels[origin.kind]} className='cloudConsoleWide'>
            {(Object.keys(kindLabels) as OriginKind[]).map((kind) => <SelectOption key={kind} value={kind}>{kindLabels[kind]}</SelectOption>)}
          </SelectField>
        </div>
        <div className='cloudConsoleField'>
          <Label size='sm' htmlFor={`${id}-address`}>Address</Label>
          <TextField size='sm'>
            <TextFieldInput id={`${id}-address`} value={origin.address} spellCheck={false} aria-invalid={addressInvalid || undefined} aria-describedby={`${id}-address-hint`} onChange={(event) => onChange({ address: event.target.value })} />
          </TextField>
          <HelperText id={`${id}-address-hint`} size='sm' invalid={addressInvalid}>{addressInvalid ? 'Enter the origin address.' : 'Host, bucket or service the edge connects to.'}</HelperText>
        </div>
        <div className='cloudConsoleFieldWide'>
          <SliderField label='Weight' value={origin.weight} min={0} max={100} step={5} format={(value) => `${value}`} hint='Traffic is split by weight among healthy origins.' onChange={(weight) => onChange({ weight })} />
        </div>
        <div className='cloudConsoleField'>
          <Label size='sm' htmlFor={`${id}-path`}>Health check path</Label>
          <TextField size='sm'>
            <TextFieldInput id={`${id}-path`} value={origin.healthPath} spellCheck={false} onChange={(event) => onChange({ healthPath: event.target.value })} />
          </TextField>
        </div>
        <div className='cloudConsoleField'>
          <Label size='sm' htmlFor={`${id}-interval`}>Interval, seconds</Label>
          <NumberInput id={`${id}-interval`} label='Interval' min={5} max={300} value={origin.interval} onChangeValue={(interval) => onChange({ interval })} />
        </div>
        <div className='cloudConsoleField'>
          <Label size='sm' htmlFor={`${id}-healthy`}>Healthy after</Label>
          <NumberInput id={`${id}-healthy`} label='Healthy threshold' min={1} max={10} value={origin.healthyThreshold} onChangeValue={(healthyThreshold) => onChange({ healthyThreshold })} />
        </div>
        <div className='cloudConsoleField'>
          <Label size='sm' htmlFor={`${id}-unhealthy`}>Unhealthy after</Label>
          <NumberInput id={`${id}-unhealthy`} label='Unhealthy threshold' min={1} max={10} value={origin.unhealthyThreshold} onChangeValue={(unhealthyThreshold) => onChange({ unhealthyThreshold })} />
        </div>
        <div className='cloudConsoleField'>
          <Label size='sm' htmlFor={`${id}-connect`}>Connect timeout, s</Label>
          <NumberInput id={`${id}-connect`} label='Connect timeout' min={1} max={60} value={origin.connectTimeout} onChangeValue={(connectTimeout) => onChange({ connectTimeout })} />
        </div>
        <div className='cloudConsoleField'>
          <Label size='sm' htmlFor={`${id}-read`}>Read timeout, s</Label>
          <NumberInput id={`${id}-read`} label='Read timeout' min={1} max={180} value={origin.readTimeout} onChangeValue={(readTimeout) => onChange({ readTimeout })} />
        </div>
        <div className='cloudConsoleFieldWide'>
          <SwitchRow label='Keep-alive' description='Reuse connections to the origin' checked={origin.keepAlive} onChange={(keepAlive) => onChange({ keepAlive })} />
        </div>
      </div>
    </Card>
  );
}

export function OriginsTab({ draft, onChange }: ConfigTabProps) {
  const id = useId();
  const [created, setCreated] = useState(draft.origins.length);
  const [announcement, setAnnouncement] = useState('');
  const totalWeight = draft.origins.reduce((sum, origin) => sum + origin.weight, 0);

  const update = (originId: string, patch: Partial<Origin>) => {
    onChange({ origins: draft.origins.map((origin) => (origin.id === originId ? { ...origin, ...patch } : origin)) });
  };

  const move = (from: number, to: number) => {
    onChange({ origins: moveItem(draft.origins, from, to) });
    setAnnouncement(`${draft.origins[from].name} moved to position ${to + 1} of ${draft.origins.length}`);
  };

  const dragProps = useDragReorder(move);

  const add = () => {
    const next = created + 1;
    setCreated(next);
    onChange({
      origins: [...draft.origins, { id: `o-${next}-${draft.origins.length}`, name: `origin-${next}`, kind: 'url', address: '', weight: 10, healthPath: '/healthz', interval: 30, healthyThreshold: 2, unhealthyThreshold: 3, connectTimeout: 5, readTimeout: 30, keepAlive: true }],
    });
  };

  return (
    <div className='cloudConsoleSettings cloudConsoleCdnColumns'>
      <div className='cloudConsoleSettingsForm'>
        {draft.origins.map((origin) => (
          <OriginCard
            key={origin.id}
            origin={origin}
            share={totalWeight === 0 ? 0 : origin.weight / totalWeight}
            canRemove={draft.origins.length > 1}
            onChange={(patch) => update(origin.id, patch)}
            onRemove={() => onChange({ origins: draft.origins.filter((item) => item.id !== origin.id) })}
          />
        ))}
        <Button type='button' size='sm' variant='secondary' appearance='ghost' className='cloudConsoleStartButton' disabled={draft.origins.length >= MAX_ORIGINS} onClick={add}>
          <Icon size='sm'><PlusIcon /></Icon>
          Add origin
        </Button>
      </div>
      <div className='cloudConsoleSettingsForm'>
        <Card size='sm' className='cloudConsoleCard' aria-labelledby={`${id}-failover`}>
          <CardHeader id={`${id}-failover`} title='Failover order' description='When an origin fails its health check, the next one takes its traffic. Drag or use the arrow keys on a handle.' />
          <ol className='cloudConsoleReorderList'>
            {draft.origins.map((origin, index) => (
              <li key={origin.id} className='cloudConsoleReorderRow' {...dragProps(index)}>
                <ReorderHandle label={`Move ${origin.name}`} index={index} total={draft.origins.length} onMove={move} />
                <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>{index + 1}</Text>
                <span className='cloudConsoleStack cloudConsoleShrink'>
                  <Text textStyle='label-sm' className='cloudConsoleTruncate'>{origin.name}</Text>
                  <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleTruncate'>{origin.address || 'No address yet'}</Text>
                </span>
              </li>
            ))}
          </ol>
          <Text textStyle='caption' role='status' className='cloudConsoleVisuallyHidden'>{announcement}</Text>
        </Card>
        <Card size='sm' className='cloudConsoleCard' aria-labelledby={`${id}-shield`}>
          <CardHeader id={`${id}-shield`} title='Origin shield' description='One region fetches from the origin for every edge location, so the origin sees far fewer requests.' />
          <div className='cloudConsoleField'>
            <Label size='sm' htmlFor={`${id}-shield-region`}>Shield region</Label>
            <SelectField<string> id={`${id}-shield-region`} value={draft.shield} onChangeValue={(shield) => onChange({ shield: shield ?? 'none' })} display={draft.shield === 'none' ? 'No shield' : draft.shield} className='cloudConsoleWide'>
              <SelectOption value='none'>No shield</SelectOption>
              {regions.map((region) => <SelectOption key={region.id} value={region.id} label={region.id}>{region.id} · {region.label}</SelectOption>)}
            </SelectField>
          </div>
        </Card>
      </div>
    </div>
  );
}
