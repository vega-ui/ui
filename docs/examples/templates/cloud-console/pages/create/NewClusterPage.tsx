import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Button,
  CheckboxCard,
  CheckboxCardContent,
  CheckboxCardControl,
  CheckboxCardControlInput,
  CheckboxCardDescription,
  CheckboxCardTitle,
  Fieldset,
  FieldsetLegend,
  Heading,
  HelperText,
  Icon,
  Label,
  SelectOption,
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { CircleAlertIcon, PlusIcon, Trash2Icon } from '@vega-ui/icons';
import {
  addOns,
  estimateCost,
  isValidCidr,
  machineTypes,
  provisionSteps,
  type ClusterRequest,
  type Location,
  type NodePool,
} from '../../data';
import { useConsole } from '../../lib/context';
import { useClusters, useConsoleDispatch, useLive } from '../../lib/store';
import { useLoader } from '../../lib/useResource';
import { money, plural } from '../../format';
import { Advanced, Recommended } from '../../parts/Advanced';
import { Segmented } from '../../parts/controls';
import { CheckIcons, CheckboxField, NumberInput, SelectField } from '../../parts/fields';
import { ProvisionSteps } from '../services/Inspector';
import { RegionPicker } from './RegionPicker';

const NAME_PATTERN = /^[a-z][a-z0-9-]{1,38}[a-z0-9]$/;
const MAX_POOLS = 5;
const MAX_NODES = 500;

type Errors = Partial<Record<'name' | 'zones' | 'pools' | 'cidr', string>>;

type Size = 'small' | 'standard' | 'large';

const sizes: Record<Size, { label: string, pool: Omit<NodePool, 'id' | 'name'> }> = {
  small: { label: 'Small', pool: { machine: 'std-2', count: 2 } },
  standard: { label: 'Standard', pool: { machine: 'std-4', count: 3 } },
  large: { label: 'Large', pool: { machine: 'std-8', count: 6 } },
};

const machineOf = (id: string) => machineTypes.find((machine) => machine.id === id) ?? machineTypes[0];

const freeName = (taken: string[]) => {
  let index = taken.length + 1;
  while (taken.includes(`cluster-${index}`)) index += 1;
  return `cluster-${index}`;
};

const validate = (request: ClusterRequest, taken: string[]): Errors => {
  const errors: Errors = {};
  if (!NAME_PATTERN.test(request.name)) errors.name = 'Use 3–40 lowercase letters, digits and dashes, starting with a letter.';
  else if (taken.includes(request.name)) errors.name = 'A cluster with this name already exists.';
  if (request.zones.length === 0) errors.zones = 'Choose at least one zone.';
  const broken = request.pools.find((pool) => Number.isNaN(pool.count) || pool.count < 1 || pool.count > MAX_NODES || pool.name.trim() === '');
  if (broken !== undefined) errors.pools = `Every pool needs a name and 1–${MAX_NODES} nodes.`;
  if (!isValidCidr(request.cidr)) errors.cidr = 'Enter a private range such as 10.40.0.0/16, with a prefix from /12 to /24.';
  return errors;
};

interface StepProps {
  request: ClusterRequest
  errors: Errors
  onChange(patch: Partial<ClusterRequest>): void
}

function ZonesField({ request, errors, onChange, locations }: StepProps & { locations: Location[] }) {
  const id = useId();
  const zones = locations.find((item) => item.id === request.region)?.zones ?? request.zones;

  const toggleZone = (zone: string, checked: boolean) => {
    onChange({ zones: checked ? zones.filter((item) => item === zone || request.zones.includes(item)) : request.zones.filter((item) => item !== zone) });
  };

  return (
    <Fieldset className='cloudConsoleFieldset' aria-describedby={`${id}-zones-hint`}>
      <FieldsetLegend className='cloudConsoleLegendText'>Zones</FieldsetLegend>
      <div className='cloudConsoleZonePicks'>
        {zones.map((zone) => (
          <CheckboxField key={zone} checked={request.zones.includes(zone)} aria-invalid={errors.zones !== undefined || undefined} onChange={(event) => toggleZone(zone, event.currentTarget.checked)}>
            {zone}
          </CheckboxField>
        ))}
      </div>
      <HelperText id={`${id}-zones-hint`} size='sm' invalid={errors.zones !== undefined}>{errors.zones ?? 'Spread nodes across zones to survive a zone outage.'}</HelperText>
    </Fieldset>
  );
}

function PoolsStep({ request, errors, onChange }: StepProps) {
  const id = useId();
  const [created, setCreated] = useState(request.pools.length);

  const update = (poolId: string, patch: Partial<NodePool>) => {
    onChange({ pools: request.pools.map((pool) => (pool.id === poolId ? { ...pool, ...patch } : pool)) });
  };

  const add = () => {
    const next = created + 1;
    setCreated(next);
    onChange({ pools: [...request.pools, { id: `pool-${next}`, name: `pool-${next}`, machine: 'std-2', count: 2 }] });
  };

  return (
    <>
      <ul className='cloudConsolePools'>
        {request.pools.map((pool, index) => {
          const machine = machineOf(pool.machine);
          const countInvalid = errors.pools !== undefined && (Number.isNaN(pool.count) || pool.count < 1 || pool.count > MAX_NODES);
          return (
            <li key={pool.id} className='cloudConsolePool'>
              <div className='cloudConsoleSpread'>
                <Text textStyle='label-sm'>Pool {index + 1}</Text>
                <Button type='button' square size='sm' variant='secondary' appearance='transparent' aria-label={`Remove pool ${pool.name || index + 1}`} disabled={request.pools.length === 1} onClick={() => onChange({ pools: request.pools.filter((item) => item.id !== pool.id) })}>
                  <Icon size='sm'><Trash2Icon /></Icon>
                </Button>
              </div>
              <div className='cloudConsolePoolFields'>
                <div className='cloudConsoleField'>
                  <Label size='sm' htmlFor={`${id}-${pool.id}-name`}>Name</Label>
                  <TextField size='sm'>
                    <TextFieldInput id={`${id}-${pool.id}-name`} value={pool.name} aria-invalid={(errors.pools !== undefined && pool.name.trim() === '') || undefined} onChange={(event) => update(pool.id, { name: event.target.value })} />
                  </TextField>
                </div>
                <div className='cloudConsoleField'>
                  <Label size='sm' htmlFor={`${id}-${pool.id}-machine`}>Machine</Label>
                  <SelectField<string> id={`${id}-${pool.id}-machine`} value={pool.machine} onChangeValue={(value) => { if (value !== null) update(pool.id, { machine: value }); }} display={`${machine.label} · ${machine.cpu} vCPU · ${machine.memory} GB`}>
                    {machineTypes.map((item) => (
                      <SelectOption key={item.id} value={item.id} label={item.label} className='cloudConsoleMachineOption'>
                        <span className='cloudConsoleStack'>
                          <span>{item.label}</span>
                          <Text textStyle='caption' className='cloudConsoleOptionHint'>{item.family} · {item.cpu} vCPU · {item.memory} GB</Text>
                        </span>
                        <Text textStyle='caption' className='cloudConsoleOptionHint cloudConsoleNumeric'>{money.format(item.price)}/mo</Text>
                      </SelectOption>
                    ))}
                  </SelectField>
                </div>
                <div className='cloudConsoleField'>
                  <Label size='sm' htmlFor={`${id}-${pool.id}-count`}>Nodes</Label>
                  <NumberInput id={`${id}-${pool.id}-count`} label='Nodes' min={1} max={MAX_NODES} value={pool.count} onChangeValue={(value) => update(pool.id, { count: value })} invalid={countInvalid} />
                </div>
              </div>
              <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>
                {Number.isNaN(pool.count) ? '—' : `${pool.count * machine.cpu} vCPU · ${pool.count * machine.memory} GB · ${money.format(pool.count * machine.price)}/mo`}
              </Text>
            </li>
          );
        })}
      </ul>
      {errors.pools && <HelperText size='sm' invalid role='alert'>{errors.pools}</HelperText>}
      <Button type='button' size='sm' variant='secondary' appearance='ghost' className='cloudConsoleSelfStart' disabled={request.pools.length >= MAX_POOLS} onClick={add}>
        <Icon size='sm'><PlusIcon /></Icon>
        {request.pools.length >= MAX_POOLS ? `Up to ${MAX_POOLS} pools` : 'Add node pool'}
      </Button>
    </>
  );
}

function NetworkStep({ request, errors, onChange }: StepProps) {
  const id = useId();
  const prefix = Number(request.cidr.split('/')[1]);
  const addresses = isValidCidr(request.cidr) ? 2 ** (32 - prefix) : 0;

  return (
    <div className='cloudConsoleField'>
      <Label size='sm' htmlFor={`${id}-cidr`}>Pod network (CIDR)</Label>
      <TextField size='sm'>
        <TextFieldInput
          id={`${id}-cidr`}
          value={request.cidr}
          className='cloudConsoleMono'
          spellCheck={false}
          autoComplete='off'
          aria-invalid={errors.cidr !== undefined || undefined}
          aria-describedby={`${id}-cidr-hint`}
          onChange={(event) => onChange({ cidr: event.target.value.trim() })}
        />
      </TextField>
      <HelperText id={`${id}-cidr-hint`} size='sm' invalid={errors.cidr !== undefined}>
        {errors.cidr ?? (addresses > 0 ? `${addresses.toLocaleString('en-US')} addresses, enough for about ${Math.floor(addresses / 110).toLocaleString('en-US')} nodes.` : 'Private range for pod addresses, for example 10.40.0.0/16.')}
      </HelperText>
    </div>
  );
}

function AddOnsStep({ request, onChange }: StepProps) {
  const toggle = (addOn: string, checked: boolean) => {
    onChange({ addOns: checked ? [...request.addOns, addOn] : request.addOns.filter((item) => item !== addOn) });
  };

  return (
    <Fieldset className='cloudConsoleFieldset'>
      <FieldsetLegend className='cloudConsoleVisuallyHidden'>Add-ons</FieldsetLegend>
      <div className='cloudConsoleAddOns'>
        {addOns.map((addOn) => (
          <CheckboxCard key={addOn.id} size='sm' className='cloudConsoleAddOn'>
            <CheckboxCardContent>
              <CheckboxCardTitle>{addOn.label}</CheckboxCardTitle>
              <CheckboxCardDescription>{addOn.description}</CheckboxCardDescription>
              <Text textStyle='caption' className='cloudConsoleAddOnPrice cloudConsoleNumeric'>{addOn.price === 0 ? 'Included' : `${money.format(addOn.price)}/mo`}</Text>
            </CheckboxCardContent>
            <CheckboxCardControl>
              <CheckboxCardControlInput checked={request.addOns.includes(addOn.id)} onChange={(event) => toggle(addOn.id, event.currentTarget.checked)} />
              <CheckIcons />
            </CheckboxCardControl>
          </CheckboxCard>
        ))}
      </div>
    </Fieldset>
  );
}

const PROGRESS_STEPS = 2;

const readyMinutes = (nodes: number) => 3 + Math.ceil(nodes / 20);

function Provisioning({ clusterId, name }: { clusterId: string, name: string }) {
  const { navigate, notify } = useConsole();
  const { provisions } = useLive();
  const step = provisions.find((item) => item.id === clusterId)?.step ?? provisionSteps.length;

  const openInspector = () => {
    notify({ tone: 'loading', title: `Creating ${name}`, description: 'Ready in a few minutes. You can keep working.' });
    navigate({ page: 'services', serviceId: clusterId }, { replace: true });
  };

  useEffect(() => {
    if (step >= PROGRESS_STEPS) openInspector();
  });

  return (
    <section className='cloudConsoleGroupedSection' aria-label={`Creating ${name}`}>
      <ProvisionSteps step={step} />
      <Button type='button' size='sm' variant='primary' appearance='transparent' className='cloudConsoleSelfStart' onClick={openInspector}>Continue in Services</Button>
    </section>
  );
}

function Section({ id, title, badge, children }: { id?: string, title: string, badge?: ReactNode, children: ReactNode }) {
  const generatedId = useId();
  const headingId = id ?? generatedId;

  return (
    <section className='cloudConsoleCreateSection' aria-labelledby={headingId}>
      <div className='cloudConsoleRow'>
        <Heading id={headingId} as='h2' textStyle='label' className='cloudConsoleGroupTitle'>{title}</Heading>
        {badge}
      </div>
      <div className='cloudConsoleGroupedSection'>{children}</div>
    </section>
  );
}

export function NewClusterPage() {
  const { api, goBack } = useConsole();
  const dispatch = useConsoleDispatch();
  const taken = useClusters().map((cluster) => cluster.name);
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const locations = useLoader(() => api.loadLocations(), 'locations');
  const nearest = locations.state.status === 'ready'
    ? [...locations.state.data].filter((item) => item.availability !== 'unavailable').sort((left, right) => left.latency - right.latency)[0]
    : undefined;
  const [request, setRequest] = useState<ClusterRequest>(() => ({
    name: freeName(taken),
    region: 'eu-1',
    zones: ['eu-1a', 'eu-1b', 'eu-1c'],
    pools: [{ id: 'pool-1', name: 'general', ...sizes.standard.pool }],
    cidr: '10.40.0.0/16',
    addOns: ['metrics', 'logs'],
  }));
  const [touchedRegion, setTouchedRegion] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [attempt, setAttempt] = useState(0);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');
  const [createdId, setCreatedId] = useState<string | null>(null);

  const region = !touchedRegion && nearest ? nearest.id : request.region;
  const zones = !touchedRegion && nearest ? nearest.zones : request.zones;
  const current = { ...request, region, zones };
  const size = (Object.keys(sizes) as Size[]).find((key) => current.pools.length === 1 && current.pools[0].machine === sizes[key].pool.machine && current.pools[0].count === sizes[key].pool.count);
  const cost = estimateCost(current.pools.filter((pool) => !Number.isNaN(pool.count)), current.addOns);
  const nodes = current.pools.reduce((sum, pool) => sum + (Number.isNaN(pool.count) ? 0 : pool.count), 0);

  useEffect(() => {
    if (attempt === 0) return;
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [attempt]);

  const change = (patch: Partial<ClusterRequest>) => {
    if (patch.region !== undefined || patch.zones !== undefined) setTouchedRegion(true);
    setRequest({ ...current, ...patch });
    setErrors({});
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate(current, taken);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      if (found.zones ?? found.pools ?? found.cidr) setAdvancedOpen(true);
      setAttempt(attempt + 1);
      return;
    }
    setPending(true);
    setFailure('');
    try {
      await api.createCluster(current);
      const clusterId = `cl-${current.name}-${Date.now().toString(36)}`;
      dispatch({ type: 'provision', id: clusterId, request: current });
      setCreatedId(clusterId);
    } catch (error) {
      setPending(false);
      setFailure(error instanceof Error ? error.message : 'The cluster was not created.');
    }
  };

  const props = { request: current, errors, onChange: change };
  const advancedErrors = errors.zones ?? errors.pools ?? errors.cidr;

  return (
    <form key={createdId === null ? 'form' : 'progress'} ref={formRef} noValidate onSubmit={submit} className='cloudConsolePage cloudConsoleCreatePage' aria-labelledby={`${id}-title`}>
      <div className='cloudConsolePageHeader'>
        <div className='cloudConsoleStack cloudConsoleShrink'>
          <Heading id={`${id}-title`} as='h1' textStyle='title' className='cloudConsoleLargeTitle'>New cluster</Heading>
          <Text textStyle='body-sm' className='cloudConsoleMuted' aria-live='polite'>{createdId === null ? 'Ready to create. Change only what you need.' : `Creating ${current.name}. This usually takes a few minutes.`}</Text>
        </div>
      </div>
      {createdId !== null ? (
        <div className='cloudConsoleCreateBody'>
          <Provisioning clusterId={createdId} name={current.name} />
        </div>
      ) : (
        <>
          <div className='cloudConsoleCreateBody'>
            <Section title='Name'>
              <div className='cloudConsoleField'>
                <Label size='sm' htmlFor={`${id}-name`} className='cloudConsoleVisuallyHidden'>Name</Label>
                <TextField size='sm'>
                  <TextFieldInput
                    id={`${id}-name`}
                    value={current.name}
                    autoComplete='off'
                    spellCheck={false}
                    aria-invalid={errors.name !== undefined || undefined}
                    aria-describedby={`${id}-name-hint`}
                    onChange={(event) => change({ name: event.target.value.toLowerCase() })}
                  />
                </TextField>
                <HelperText id={`${id}-name-hint`} size='sm' invalid={errors.name !== undefined}>{errors.name ?? 'Shown in URLs and the CLI.'}</HelperText>
              </div>
            </Section>
            <Section title='Size' badge={size === 'standard' ? <Recommended /> : undefined}>
              <Segmented<Size | 'custom'>
                label='Size'
                visibleLabel={false}
                value={size ?? 'custom'}
                options={[
                  ...(Object.keys(sizes) as Size[]).map((value) => ({ value, label: sizes[value].label })),
                  ...(size === undefined ? [{ value: 'custom' as const, label: 'Custom' }] : []),
                ]}
                onChange={(value) => { if (value !== 'custom') change({ pools: [{ id: 'pool-1', name: 'general', ...sizes[value].pool }] }); }}
              />
              <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>
                {plural(nodes, 'node')} · {current.pools.map((pool) => machineOf(pool.machine).label).join(', ')} · good for {size === 'small' ? 'testing and small apps' : size === 'large' ? 'busy production workloads' : 'most production apps'}
              </Text>
            </Section>
            <Section id={`${id}-region`} title='Region' badge={nearest && region === nearest.id ? <Recommended /> : undefined}>
              <RegionPicker state={locations.state} value={region} onRetry={locations.retry} onSelect={(location) => change({ region: location.id, zones: location.zones })} labelledBy={`${id}-region`} />
            </Section>
            <Advanced summary={advancedErrors ? 'Check these settings' : `${current.zones.length} zones · ${current.cidr} · ${current.addOns.length} add-ons`} open={advancedOpen} onChangeOpen={setAdvancedOpen}>
              <ZonesField {...props} locations={locations.state.status === 'ready' ? locations.state.data : []} />
              <PoolsStep {...props} />
              <NetworkStep {...props} />
              <AddOnsStep {...props} />
            </Advanced>
          </div>
          <div className='cloudConsoleDeployBar cloudConsoleCreateBar' role='region' aria-label='Create cluster'>
            {failure && (
              <Alert variant='error' role='alert' className='cloudConsoleDeployFailure'>
                <AlertIcon><CircleAlertIcon /></AlertIcon>
                <AlertContent>
                  <Text>Cluster not created</Text>
                  <Text textStyle='body-sm'>{failure}</Text>
                </AlertContent>
              </Alert>
            )}
            <Text textStyle='label-sm' className='cloudConsoleNumeric cloudConsoleShrink' aria-live='polite'>{money.format(cost.total)}/month · ready in ~{readyMinutes(nodes)} min</Text>
            <div className='cloudConsoleActions'>
              <Button type='button' size='sm' variant='secondary' appearance='transparent' className='cloudConsoleHideMobile' onClick={() => goBack({ page: 'services' })}>Cancel</Button>
              <Button type='submit' size='sm' disabled={pending}>{pending ? 'Creating…' : failure ? 'Try again' : 'Create cluster'}</Button>
            </div>
          </div>
        </>
      )}
    </form>
  );
}
