import { useId, useState, type FormEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Button,
  FileField,
  FileFieldInput,
  FileFieldTrigger,
  FileFieldValue,
  Heading,
  HelperText,
  Label,
  SelectOption,
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { CircleAlertIcon } from '@vega-ui/icons';
import { models, tuneEstimate, type AiData, type FineTuneRequest, type TuneMethod } from '../../ai';
import { useConsole } from '../../lib/context';
import { useLive } from '../../lib/store';
import { count, money } from '../../format';
import { Advanced, Recommended } from '../../parts/Advanced';
import { CloseButton } from '../../parts/common';
import { Segmented, SliderField } from '../../parts/controls';
import { NumberInput, SelectField } from '../../parts/fields';
import { SidePanel } from '../../parts/SidePanel';

const storedDatasets = ['support-tickets-2026.jsonl', 'product-descriptions.jsonl', 'code-reviews-q3.jsonl'];

const LEARNING_RATE = /^(\d+(\.\d+)?)(e-?\d+)?$/i;

interface FineTuneSheetProps {
  open: boolean
  onChangeOpen(open: boolean): void
  onCreated(data: AiData): void
}

export function FineTuneSheet({ open, onChangeOpen, onCreated }: FineTuneSheetProps) {
  const { ai, notify, navigate } = useConsole();
  const { tick } = useLive();
  const id = useId();
  const [source, setSource] = useState<'storage' | 'upload'>('storage');
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');
  const [request, setRequest] = useState<FineTuneRequest>({ name: 'fine-tune-1', model: 'open-lm-8b', dataset: storedDatasets[0], method: 'lora', epochs: 3, learningRate: '2e-4', rank: 16, evalSplit: 10 });
  const change = (patch: Partial<FineTuneRequest>) => setRequest((current) => ({ ...current, ...patch }));

  const rate = Number(request.learningRate);
  const errors = {
    name: /^[a-z][a-z0-9-]{2,39}$/.test(request.name) ? '' : 'Start with a letter; 3–40 lowercase letters, digits and dashes.',
    dataset: request.dataset === '' ? 'Choose a dataset.' : request.dataset.endsWith('.jsonl') ? '' : 'Datasets are JSON Lines files (.jsonl).',
    rate: LEARNING_RATE.test(request.learningRate) && rate > 0 && rate < 0.1 ? '' : 'Use a number between 0 and 0.1, like 2e-4.',
  };
  const invalid = Object.values(errors).some((message) => message !== '');
  const estimate = tuneEstimate(request);
  const show = (key: keyof typeof errors) => submitted && errors[key] !== '';

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (invalid) return;
    setPending(true);
    setFailure('');
    try {
      const data = await ai.createFineTune(request, tick);
      setPending(false);
      onCreated(data);
      onChangeOpen(false);
      notify({ tone: 'success', title: `${request.name} started`, description: `About ${count.format(estimate.gpuHours)} GPU-hours` });
      navigate({ page: 'services', filter: 'ai', serviceId: data.jobs[0]?.id });
    } catch (error) {
      setPending(false);
      setFailure(error instanceof Error ? error.message : 'The job was not started.');
    }
  };

  return (
    <SidePanel open={open} onChangeOpen={onChangeOpen} aria-labelledby={`${id}-title`} className='cloudConsoleCreatePanel'>
      <form noValidate onSubmit={submit} className='cloudConsolePanelForm'>
        <div className='cloudConsoleDialogHeader'>
          <Heading id={`${id}-title`} as='h2' textStyle='title'>New fine-tune</Heading>
          <CloseButton type='button' onClick={() => onChangeOpen(false)} />
        </div>
        <div className='cloudConsolePanelScroll'>
          <div className='cloudConsoleRow'>
            <Text textStyle='body-sm' className='cloudConsoleMuted'>LoRA, 3 epochs and a 10% evaluation split are set for you.</Text>
            <Recommended />
          </div>
          <div className='cloudConsoleFieldGrid'>
            <div className='cloudConsoleField'>
              <Label size='sm' htmlFor={`${id}-name`}>Job name</Label>
              <TextField size='sm'>
                <TextFieldInput id={`${id}-name`} value={request.name} placeholder='support-tone-v2' spellCheck={false} autoComplete='off' aria-invalid={show('name') || undefined} aria-describedby={`${id}-name-hint`} onChange={(event) => change({ name: event.target.value.toLowerCase() })} />
              </TextField>
              <HelperText id={`${id}-name-hint`} size='sm' invalid={show('name')}>{show('name') ? errors.name : 'Also names the resulting model.'}</HelperText>
            </div>
            <div className='cloudConsoleField'>
              <Label size='sm' htmlFor={`${id}-model`}>Base model</Label>
              <SelectField<string> id={`${id}-model`} value={request.model} onChangeValue={(model) => model && change({ model })} className='cloudConsoleWide'>
                {models.filter((model) => model.task !== 'Embeddings').map((model) => <SelectOption key={model.id} value={model.id}>{model.name}</SelectOption>)}
              </SelectField>
            </div>
          </div>
          <Segmented label='Dataset' value={source} options={[{ value: 'storage', label: 'From storage' }, { value: 'upload', label: 'Upload file' }]} onChange={(next) => { setSource(next); change({ dataset: '' }); }} />
          {source === 'storage' && (
            <div className='cloudConsoleField'>
              <SelectField<string> label='Dataset in storage' placeholder='Choose a dataset' value={request.dataset || null} onChangeValue={(dataset) => change({ dataset: dataset ?? '' })} className='cloudConsoleWide'>
                {storedDatasets.map((name) => <SelectOption key={name} value={name}>{name}</SelectOption>)}
              </SelectField>
              {show('dataset') && <HelperText size='sm' invalid>{errors.dataset}</HelperText>}
            </div>
          )}
          {source === 'upload' && (
            <div className='cloudConsoleField'>
              <FileField accept='.jsonl'>
                <TextField size='sm'>
                  <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
                    <FileFieldInput aria-label='Dataset file' aria-invalid={show('dataset') || undefined} aria-describedby={`${id}-file-hint`} onChange={(event) => change({ dataset: event.currentTarget.files?.[0]?.name ?? '' })} />
                    Choose file
                  </FileFieldTrigger>
                  <FileFieldValue placeholder='No file chosen' />
                </TextField>
              </FileField>
              <HelperText id={`${id}-file-hint`} size='sm' invalid={show('dataset')}>{show('dataset') ? errors.dataset : 'JSON Lines with prompt and completion fields, up to 2 GB.'}</HelperText>
            </div>
          )}
          <Advanced summary={`${request.method === 'lora' ? 'LoRA' : 'Full'} · ${request.epochs} epochs · rate ${request.learningRate}`} defaultOpen={show('rate')}>
          <Segmented<TuneMethod> label='Method' value={request.method} options={[{ value: 'lora', label: 'LoRA adapters' }, { value: 'full', label: 'Full fine-tune' }]} onChange={(method) => change({ method })} />
          <div className='cloudConsoleFieldGrid'>
            <div className='cloudConsoleField'>
              <Label size='sm' htmlFor={`${id}-epochs`}>Epochs</Label>
              <NumberInput id={`${id}-epochs`} label='Epochs' min={1} max={20} value={request.epochs} onChangeValue={(epochs) => change({ epochs: Number.isNaN(epochs) ? 1 : epochs })} />
            </div>
            <div className='cloudConsoleField'>
              <Label size='sm' htmlFor={`${id}-rate`}>Learning rate</Label>
              <TextField size='sm'>
                <TextFieldInput id={`${id}-rate`} value={request.learningRate} className='cloudConsoleMono' spellCheck={false} inputMode='decimal' aria-invalid={show('rate') || undefined} aria-describedby={`${id}-rate-hint`} onChange={(event) => change({ learningRate: event.target.value.trim() })} />
              </TextField>
              <HelperText id={`${id}-rate-hint`} size='sm' invalid={show('rate')}>{show('rate') ? errors.rate : 'Typical for LoRA: 1e-4 to 3e-4.'}</HelperText>
            </div>
          </div>
          {request.method === 'lora' && <SliderField label='LoRA rank' value={request.rank} min={4} max={128} step={4} format={(value) => String(value)} hint='Higher ranks learn more and cost more.' onChange={(rank) => change({ rank })} />}
          <SliderField label='Evaluation split' value={request.evalSplit} min={0} max={30} format={(value) => `${value}%`} hint='Held out to report validation loss.' onChange={(evalSplit) => change({ evalSplit })} />
          </Advanced>
          {failure && (
            <Alert variant='error' role='alert'>
              <AlertIcon><CircleAlertIcon /></AlertIcon>
              <AlertContent>
                <Text>Job not started</Text>
                <Text textStyle='body-sm'>{failure}</Text>
              </AlertContent>
            </Alert>
          )}
        </div>
        <div className='cloudConsolePanelFooter'>
          <div className='cloudConsoleStack'>
            <Text textStyle='label' className='cloudConsoleNumeric'>{money.format(estimate.cost)}</Text>
            <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>~{count.format(estimate.gpuHours)} GPU-hours</Text>
          </div>
          <Button type='submit' size='sm' disabled={pending}>{pending ? 'Starting…' : failure ? 'Try again' : 'Start fine-tune'}</Button>
        </div>
      </form>
    </SidePanel>
  );
}
