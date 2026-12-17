import { useId, useState, type FormEvent } from 'react';
import { Alert, AlertContent, AlertIcon, Button, Fieldset, FieldsetLegend, Heading, HelperText, Label, Radio, SelectOption, Text, TextField, TextFieldInput } from '@vega-ui/react';
import { CircleAlertIcon } from '@vega-ui/icons';
import { GPUS_PER_NODE, gpuTypes, images, launchEstimate, type AiData, type LaunchRequest, type Orchestration } from '../../ai';
import { regions } from '../../data';
import { useConsole } from '../../lib/context';
import { useLive } from '../../lib/store';
import { count, money } from '../../format';
import { Advanced, Recommended } from '../../parts/Advanced';
import { CloseButton } from '../../parts/common';
import { Segmented, SliderField } from '../../parts/controls';
import { SelectField } from '../../parts/fields';
import { SidePanel } from '../../parts/SidePanel';

const NAME_PATTERN = /^[a-z][a-z0-9-]{2,39}$/;

const nodeOptions = ['1', '2', '4', '8'] as const;

const orchestrationLabels: Record<Orchestration, string> = { kubernetes: 'Kubernetes', slurm: 'Slurm', ray: 'Ray' };

const workerSizes = ['8 vCPU · 64 GB', '32 vCPU · 256 GB', '96 vCPU · 768 GB'];

interface LaunchSheetProps {
  open: boolean
  onChangeOpen(open: boolean): void
  onLaunched(data: AiData): void
}

export function LaunchSheet({ open, onChangeOpen, onLaunched }: LaunchSheetProps) {
  const { ai, notify, navigate } = useConsole();
  const { tick } = useLive();
  const id = useId();
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');
  const [request, setRequest] = useState<LaunchRequest>({
    name: 'train-cluster',
    gpu: 'a80',
    nodes: 2,
    orchestration: 'kubernetes',
    image: images[0],
    storage: 20,
    region: 'eu-1',
    partition: 'gpu',
    queue: 'normal',
    headSize: workerSizes[0],
    workerSize: workerSizes[1],
  });

  const change = (patch: Partial<LaunchRequest>) => setRequest((current) => ({ ...current, ...patch }));
  const gpu = gpuTypes.find((item) => item.id === request.gpu) ?? gpuTypes[0];
  const capacity = gpu.capacity.find((item) => item.region === request.region);
  const free = capacity === undefined ? 0 : capacity.total - capacity.used;
  const needed = request.nodes * GPUS_PER_NODE;
  const estimate = launchEstimate(request);
  const nameInvalid = !NAME_PATTERN.test(request.name);
  const capacityProblem = free < needed ? `Only ${count.format(free)} ${gpu.name.split(' ·')[0]} GPUs are free in ${request.region}.` : '';
  const partitionInvalid = request.orchestration === 'slurm' && !/^[a-z][a-z0-9_-]{0,31}$/.test(request.partition);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (nameInvalid || capacityProblem !== '' || partitionInvalid) return;
    setPending(true);
    setFailure('');
    try {
      const data = await ai.launch(request, tick);
      setPending(false);
      onLaunched(data);
      onChangeOpen(false);
      notify({ tone: 'success', title: `Launching ${request.name}`, description: `${needed} GPUs · ready in about ${estimate.minutes} minutes` });
      navigate({ page: 'services', filter: 'ai', serviceId: data.clusters[0]?.id });
    } catch (error) {
      setPending(false);
      setFailure(error instanceof Error ? error.message : 'The cluster was not launched.');
    }
  };

  return (
    <SidePanel open={open} onChangeOpen={onChangeOpen} aria-labelledby={`${id}-title`} className='cloudConsoleCreatePanel'>
      <form noValidate onSubmit={submit} className='cloudConsolePanelForm'>
        <div className='cloudConsoleDialogHeader'>
          <Heading id={`${id}-title`} as='h2' textStyle='title'>Launch GPU cluster</Heading>
          <CloseButton type='button' onClick={() => onChangeOpen(false)} />
        </div>
        <div className='cloudConsolePanelScroll'>
          <div className='cloudConsoleField'>
            <Label size='sm' htmlFor={`${id}-name`}>Name</Label>
            <TextField size='sm'>
              <TextFieldInput id={`${id}-name`} value={request.name} spellCheck={false} autoComplete='off' aria-invalid={(submitted && nameInvalid) || undefined} aria-describedby={`${id}-name-hint`} onChange={(event) => change({ name: event.target.value.toLowerCase() })} />
            </TextField>
            <HelperText id={`${id}-name-hint`} size='sm' invalid={submitted && nameInvalid}>{submitted && nameInvalid ? 'Start with a letter; 3–40 lowercase letters, digits and dashes.' : 'Shown in the scheduler and on invoices.'}</HelperText>
          </div>
          <Fieldset className='cloudConsoleFieldset'>
            <FieldsetLegend className='cloudConsoleLegendText'>GPU type</FieldsetLegend>
            <div className='cloudConsoleChoiceList'>
              {gpuTypes.map((item) => (
                <label key={item.id} className='cloudConsoleChoice' data-checked={item.id === request.gpu || undefined}>
                  <Radio size='sm' name={`${id}-gpu`} value={item.id} checked={item.id === request.gpu} onChange={() => change({ gpu: item.id })} />
                  <span className='cloudConsoleStack cloudConsoleShrink'>
                    <span className='cloudConsoleRow'>
                      <Text textStyle='label-sm'>{item.name}</Text>
                      {item.id === 'a80' && <Recommended />}
                    </span>
                    <Text textStyle='caption' className='cloudConsoleMuted'>{item.fabric} · {GPUS_PER_NODE} per node</Text>
                  </span>
                  <Text textStyle='caption' className='cloudConsoleNumeric cloudConsoleNoWrap'>${item.price.toFixed(2)}/GPU-h</Text>
                </label>
              ))}
            </div>
          </Fieldset>
          <Segmented label={`GPUs · ${GPUS_PER_NODE} per node`} value={String(request.nodes) as typeof nodeOptions[number]} options={nodeOptions.map((value) => ({ value, label: String(Number(value) * GPUS_PER_NODE) }))} onChange={(value) => change({ nodes: Number(value) })} />
          <div className='cloudConsoleField'>
            <Label size='sm' htmlFor={`${id}-region`}>Region</Label>
            <SelectField<string> id={`${id}-region`} value={request.region} onChangeValue={(region) => region && change({ region })} className='cloudConsoleWide'>
              {regions.map((region) => {
                const regionCapacity = gpu.capacity.find((item) => item.region === region.id);
                const regionFree = regionCapacity === undefined ? 0 : regionCapacity.total - regionCapacity.used;
                return (
                  <SelectOption key={region.id} value={region.id} label={region.id}>
                    <span className='cloudConsoleSpread cloudConsoleGrow'>
                      <span>{region.id} · {region.label}</span>
                      <span className='cloudConsoleMuted cloudConsoleNumeric'>{count.format(regionFree)} free</span>
                    </span>
                  </SelectOption>
                );
              })}
            </SelectField>
            {submitted && capacityProblem !== '' && <HelperText size='sm' invalid>{capacityProblem}</HelperText>}
          </div>
          <Advanced summary={`${orchestrationLabels[request.orchestration]} · ${request.image} · ${request.storage} TB`} defaultOpen={submitted && partitionInvalid}>
          <Segmented<Orchestration> label='Orchestration' value={request.orchestration} options={(Object.keys(orchestrationLabels) as Orchestration[]).map((value) => ({ value, label: orchestrationLabels[value] }))} onChange={(orchestration) => change({ orchestration })} />
          {request.orchestration === 'slurm' && (
            <div className='cloudConsoleFieldGrid'>
              <div className='cloudConsoleField'>
                <Label size='sm' htmlFor={`${id}-partition`}>Partition</Label>
                <TextField size='sm'>
                  <TextFieldInput id={`${id}-partition`} value={request.partition} className='cloudConsoleMono' spellCheck={false} aria-invalid={(submitted && partitionInvalid) || undefined} aria-describedby={`${id}-partition-hint`} onChange={(event) => change({ partition: event.target.value })} />
                </TextField>
                <HelperText id={`${id}-partition-hint`} size='sm' invalid={submitted && partitionInvalid}>{submitted && partitionInvalid ? 'Lowercase letters, digits, - and _.' : 'Default partition for sbatch.'}</HelperText>
              </div>
              <div className='cloudConsoleField'>
                <Label size='sm' htmlFor={`${id}-queue`}>Queue priority</Label>
                <SelectField<string> id={`${id}-queue`} value={request.queue} onChangeValue={(queue) => queue && change({ queue })} className='cloudConsoleWide'>
                  <SelectOption value='low'>Low · preemptible</SelectOption>
                  <SelectOption value='normal'>Normal</SelectOption>
                  <SelectOption value='high'>High</SelectOption>
                </SelectField>
              </div>
            </div>
          )}
          {request.orchestration === 'ray' && (
            <div className='cloudConsoleFieldGrid'>
              <div className='cloudConsoleField'>
                <Label size='sm' htmlFor={`${id}-head`}>Head node</Label>
                <SelectField<string> id={`${id}-head`} value={request.headSize} onChangeValue={(headSize) => headSize && change({ headSize })} className='cloudConsoleWide'>
                  {workerSizes.map((size) => <SelectOption key={size} value={size}>{size}</SelectOption>)}
                </SelectField>
              </div>
              <div className='cloudConsoleField'>
                <Label size='sm' htmlFor={`${id}-worker`}>CPU workers</Label>
                <SelectField<string> id={`${id}-worker`} value={request.workerSize} onChangeValue={(workerSize) => workerSize && change({ workerSize })} className='cloudConsoleWide'>
                  {workerSizes.map((size) => <SelectOption key={size} value={size}>{size}</SelectOption>)}
                </SelectField>
              </div>
            </div>
          )}
          <div className='cloudConsoleField'>
            <Label size='sm' htmlFor={`${id}-image`}>Base image</Label>
            <SelectField<string> id={`${id}-image`} value={request.image} onChangeValue={(image) => image && change({ image })} className='cloudConsoleWide'>
              {images.map((image) => <SelectOption key={image} value={image}>{image}</SelectOption>)}
            </SelectField>
          </div>
          <SliderField label='Shared filesystem' value={request.storage} min={0} max={500} step={10} format={(value) => `${value} TB`} hint='Mounted on every node at /shared.' onChange={(storage) => change({ storage })} />
          </Advanced>
          {failure && (
            <Alert variant='error' role='alert'>
              <AlertIcon><CircleAlertIcon /></AlertIcon>
              <AlertContent>
                <Text>Not launched</Text>
                <Text textStyle='body-sm'>{failure}</Text>
              </AlertContent>
            </Alert>
          )}
        </div>
        <div className='cloudConsolePanelFooter'>
          <div className='cloudConsoleStack'>
            <Text textStyle='label' className='cloudConsoleNumeric'>{money.format(estimate.hourly)}/hour</Text>
            <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>{needed} GPUs · ready in ~{estimate.minutes} min</Text>
          </div>
          <Button type='submit' size='sm' disabled={pending}>{pending ? 'Launching…' : failure ? 'Try again' : 'Launch'}</Button>
        </div>
      </form>
    </SidePanel>
  );
}
