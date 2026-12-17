import { useId, useState, type FormEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Badge,
  Button,
  Heading,
  Icon,
  Label,
  Radio,
  SelectOption,
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { ArrowLeftIcon, CircleAlertIcon, SearchIcon } from '@vega-ui/icons';
import { gpuTypes, models, type AiData, type License, type ModelCard, type Serving } from '../../ai';
import { useConsole } from '../../lib/context';
import { useLive } from '../../lib/store';
import { count } from '../../format';
import { Advanced, Recommended } from '../../parts/Advanced';
import { CloseButton } from '../../parts/common';
import { SelectField } from '../../parts/fields';
import { SidePanel } from '../../parts/SidePanel';

const licenseVariant: Record<License, 'success' | 'warning' | 'info'> = { Open: 'success', 'Research only': 'warning', Commercial: 'info' };

type Plan = 'fast' | 'balanced' | 'economical';

const plans: { id: Plan, label: string, description: string, serving: Serving, gpu: string }[] = [
  { id: 'fast', label: 'Fast', description: 'Largest GPUs, lowest latency, always warm.', serving: 'dedicated', gpu: 'c192' },
  { id: 'balanced', label: 'Balanced', description: 'Good speed for most apps. Scales with traffic.', serving: 'dedicated', gpu: 'a80' },
  { id: 'economical', label: 'Economical', description: 'Pay only per token. Wakes up on the first request.', serving: 'serverless', gpu: 'a80' },
];

const price = (value: number) => (value === 0 ? '—' : `$${value.toFixed(2)}`);

function Catalog({ onPick }: { onPick(model: ModelCard): void }) {
  const [query, setQuery] = useState('');
  const text = query.trim().toLowerCase();
  const matches = models.filter((item) => text === '' || item.name.toLowerCase().includes(text) || item.task.toLowerCase().includes(text));

  return (
    <>
      <TextField size='sm'>
        <Icon size='sm' className='cloudConsoleFieldIcon'><SearchIcon /></Icon>
        <TextFieldInput type='search' aria-label='Search models' placeholder='Search by name or task' value={query} onChange={(event) => setQuery(event.target.value)} />
      </TextField>
      <ul className='cloudConsoleModelGrid' aria-label='Models'>
        {matches.map((item) => (
          <li key={item.id} className='cloudConsoleModelCard'>
            <span className='cloudConsoleModelIcon' aria-hidden='true'>{item.name.slice(0, 1)}</span>
            <span className='cloudConsoleStack cloudConsoleShrink'>
              <Text textStyle='label-sm' className='cloudConsoleTruncate'>{item.name}</Text>
              <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>{item.task} · {item.params} · {count.format(item.context / 1000)}K context</Text>
              <Badge variant={licenseVariant[item.license]} className='cloudConsoleSelfStart'>{item.license}</Badge>
            </span>
            <Button type='button' size='sm' variant='primary' appearance='ghost' aria-label={`Deploy ${item.name}`} onClick={() => onPick(item)}>Deploy</Button>
          </li>
        ))}
      </ul>
      {matches.length === 0 && <Text textStyle='body-sm' className='cloudConsoleMuted'>No model matches “{query}”.</Text>}
    </>
  );
}

interface DeployModelSheetProps {
  open: boolean
  onChangeOpen(open: boolean): void
  onDeployed(data: AiData): void
}

export function DeployModelSheet({ open, onChangeOpen, onDeployed }: DeployModelSheetProps) {
  const { ai, notify, navigate } = useConsole();
  const { tick } = useLive();
  const id = useId();
  const [chosen, setChosen] = useState<ModelCard | null>(null);
  const [plan, setPlan] = useState<Plan>('balanced');
  const [gpu, setGpu] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');
  const selectedPlan = plans.find((item) => item.id === plan) ?? plans[1];
  const gpuId = gpu ?? selectedPlan.gpu;
  const gpuType = gpuTypes.find((item) => item.id === gpuId) ?? gpuTypes[0];

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (chosen === null) return;
    setPending(true);
    setFailure('');
    try {
      const data = await ai.deployModel(chosen.id, selectedPlan.serving, gpuId, tick);
      setPending(false);
      onDeployed(data);
      onChangeOpen(false);
      notify({ tone: 'success', title: `Deploying ${chosen.name}`, description: selectedPlan.serving === 'serverless' ? 'Ready in about a minute.' : 'Weights are loading onto the GPUs.' });
      navigate({ page: 'services', filter: 'ai', serviceId: data.endpoints[0]?.id });
    } catch (error) {
      setPending(false);
      setFailure(error instanceof Error ? error.message : 'The model was not deployed.');
    }
  };

  return (
    <SidePanel open={open} onChangeOpen={onChangeOpen} aria-labelledby={`${id}-title`} className='cloudConsoleCreatePanel'>
      <form noValidate onSubmit={submit} className='cloudConsolePanelForm'>
        <div className='cloudConsoleDialogHeader'>
          <div className='cloudConsoleRow cloudConsoleShrink'>
            {chosen && (
              <Button type='button' square size='sm' variant='secondary' appearance='ghost' aria-label='All models' onClick={() => setChosen(null)}>
                <Icon size='sm'><ArrowLeftIcon className='cloudConsoleDirectional' /></Icon>
              </Button>
            )}
            <Heading id={`${id}-title`} as='h2' textStyle='title' className='cloudConsoleTruncate'>{chosen ? chosen.name : 'Deploy a model'}</Heading>
          </div>
          <CloseButton type='button' onClick={() => onChangeOpen(false)} />
        </div>
        <div className='cloudConsolePanelScroll'>
          {chosen === null && <Catalog onPick={(model) => { setChosen(model); setFailure(''); }} />}
          {chosen !== null && (
            <>
              <Text textStyle='body-sm' className='cloudConsoleMuted'>{chosen.task} · {chosen.params} parameters · {count.format(chosen.context / 1000)}K context · {chosen.license}</Text>
              <fieldset className='cloudConsoleFieldset'>
                <legend className='cloudConsoleLegendText'>How should it run?</legend>
                <div className='cloudConsoleChoiceList'>
                  {plans.map((item) => {
                    const itemGpu = gpuTypes.find((type) => type.id === (gpu ?? item.gpu)) ?? gpuTypes[0];
                    return (
                      <label key={item.id} className='cloudConsoleChoice' data-checked={item.id === plan || undefined}>
                        <Radio size='sm' name={`${id}-plan`} value={item.id} checked={item.id === plan} onChange={() => setPlan(item.id)} />
                        <span className='cloudConsoleStack cloudConsoleShrink'>
                          <span className='cloudConsoleRow'>
                            <Text textStyle='label-sm'>{item.label}</Text>
                            {item.id === 'balanced' && <Recommended />}
                          </span>
                          <Text textStyle='caption' className='cloudConsoleMuted'>{item.description}</Text>
                        </span>
                        <Text textStyle='caption' className='cloudConsoleNumeric cloudConsoleNoWrap'>
                          {item.serving === 'serverless' ? `${price(chosen.output)}/1M tokens` : `$${itemGpu.price.toFixed(2)}/hour`}
                        </Text>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              {selectedPlan.serving === 'dedicated' && (
                <Advanced summary={gpuType.name}>
                  <div className='cloudConsoleField'>
                    <Label size='sm' htmlFor={`${id}-gpu`}>GPU type</Label>
                    <SelectField<string> id={`${id}-gpu`} value={gpuId} onChangeValue={(value) => value && setGpu(value)} className='cloudConsoleWide'>
                      {gpuTypes.map((item) => <SelectOption key={item.id} value={item.id} label={item.name}>{item.name} · ${item.price.toFixed(2)}/h</SelectOption>)}
                    </SelectField>
                  </div>
                </Advanced>
              )}
              {failure && (
                <Alert variant='error' role='alert'>
                  <AlertIcon><CircleAlertIcon /></AlertIcon>
                  <AlertContent>
                    <Text>Not deployed</Text>
                    <Text textStyle='body-sm'>{failure}</Text>
                  </AlertContent>
                </Alert>
              )}
            </>
          )}
        </div>
        {chosen !== null && (
          <div className='cloudConsolePanelFooter'>
            <Text textStyle='caption' className='cloudConsoleMuted'>{selectedPlan.serving === 'serverless' ? 'Scales to zero when idle' : `One ${gpuType.name.split(' ·')[0]} replica to start`}</Text>
            <Button type='submit' size='sm' disabled={pending}>{pending ? 'Deploying…' : failure ? 'Try again' : 'Deploy'}</Button>
          </div>
        )}
      </form>
    </SidePanel>
  );
}
