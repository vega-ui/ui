import { useId, useState, type FormEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Button,
  Heading,
  Icon,
  Label,
  Text,
  TextArea,
} from '@vega-ui/react';
import { CircleAlertIcon, CopyIcon, RotateCcwIcon, SendIcon, TrophyIcon } from '@vega-ui/icons';
import { answerFor, endpointLive, gpuName, modelName, type AiData, type Endpoint } from '../../ai';
import { useConsole } from '../../lib/context';
import { useLive } from '../../lib/store';
import { SliderField, SwitchRow } from '../../parts/controls';
import { NumberInput } from '../../parts/fields';

function CurlSnippet({ endpoint }: { endpoint: Endpoint }) {
  const { notify } = useConsole();
  const url = `https://${endpoint.name}.inference.example/v1/completions`;
  const text = `curl ${url} \\\n  -H "Authorization: Bearer $API_KEY" \\\n  -d '{"prompt": "Hello", "max_tokens": 64}'`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      notify({ tone: 'success', title: 'Command copied' });
    } catch {
      notify({ tone: 'error', title: 'Could not copy' });
    }
  };

  return (
    <div className='cloudConsoleSnippet'>
      <pre className='cloudConsoleMono'>
        <span className='cloudConsoleSyntaxCommand'>curl</span> <span className='cloudConsoleSyntaxString'>{url}</span> \{'\n'}
        {'  '}<span className='cloudConsoleSyntaxFlag'>-H</span> <span className='cloudConsoleSyntaxString'>&quot;Authorization: Bearer <span className='cloudConsoleSyntaxVariable'>$API_KEY</span>&quot;</span> \{'\n'}
        {'  '}<span className='cloudConsoleSyntaxFlag'>-d</span> <span className='cloudConsoleSyntaxString'>&apos;{'{'}&quot;prompt&quot;: &quot;Hello&quot;, &quot;max_tokens&quot;: 64{'}'}&apos;</span>
      </pre>
      <Button type='button' size='sm' variant='secondary' appearance='ghost' className='cloudConsoleSnippetCopy' onClick={copy}>
        <Icon size='sm'><CopyIcon /></Icon>
        Copy
      </Button>
    </div>
  );
}

function TryIt({ endpoint }: { endpoint: Endpoint }) {
  const id = useId();
  const { tick, connection } = useLive();
  const [prompt, setPrompt] = useState('Explain in two sentences why a cache helps.');
  const [request, setRequest] = useState<{ answer: string, tick: number } | null>(null);
  const available = endpoint.status === 'live' || endpoint.status === 'scaling';
  const words = request === null ? [] : request.answer.split(' ');
  const shown = request === null ? 0 : Math.min(words.length, (tick - request.tick + 1) * 7);
  const streaming = request !== null && shown < words.length;

  const send = (event: FormEvent) => {
    event.preventDefault();
    if (prompt.trim() === '' || !available) return;
    setRequest({ answer: answerFor(prompt), tick });
  };

  return (
    <form noValidate onSubmit={send} className='cloudConsoleTryIt'>
      <Label size='sm' htmlFor={`${id}-prompt`}>Try it</Label>
      <TextArea id={`${id}-prompt`} size='sm' rows={2} value={prompt} disabled={!available} onChange={(event) => setPrompt(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) send(event); }} />
      <div className='cloudConsoleSpread'>
        <Text textStyle='caption' className='cloudConsoleMuted'>{available ? 'One request, max 64 tokens. ⌘Enter to send.' : 'Start the endpoint to send requests.'}</Text>
        <Button type='submit' size='sm' variant='primary' appearance='ghost' disabled={!available || streaming || connection !== 'live'}>
          <Icon size='sm'><SendIcon /></Icon>
          Send
        </Button>
      </div>
      {request !== null && (
        <output className='cloudConsoleAnswer' aria-live='polite' aria-busy={streaming || undefined}>
          <Text textStyle='body-sm'>{words.slice(0, shown).join(' ')}{streaming && <span className='cloudConsoleCaret' aria-hidden='true' />}</Text>
          {!streaming && <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>{words.length + 9} tokens · {endpointLive(endpoint, request.tick).p50} ms to first token</Text>}
        </output>
      )}
    </form>
  );
}

export function EndpointDetails({ endpoint, onUpdate }: { endpoint: Endpoint, onUpdate(data: AiData): void }) {
  const { ai, notify } = useConsole();
  const id = useId();
  const [draft, setDraft] = useState(endpoint);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');
  const dirty = JSON.stringify(draft) !== JSON.stringify(endpoint);
  const [current, next] = draft.versions;
  const rangeInvalid = draft.minReplicas > draft.maxReplicas;

  const change = (patch: Partial<Endpoint>) => setDraft((value) => ({ ...value, ...patch }));

  const split = (weight: number) => change({ versions: [{ ...current, weight }, { ...next, weight: 100 - weight }] });

  const save = async (value: Endpoint, message: string) => {
    setPending(true);
    setFailure('');
    try {
      onUpdate(await ai.updateEndpoint(value));
      setPending(false);
      notify({ tone: 'success', title: message, description: value.name });
    } catch (error) {
      setPending(false);
      setFailure(error instanceof Error ? error.message : 'The endpoint was not updated.');
    }
  };

  const promote = () => {
    const value = { ...draft, versions: [{ ...next, weight: 100 }] };
    setDraft(value);
    save(value, `${next.id} now serves all traffic`);
  };

  const rollback = () => {
    const value = { ...draft, versions: [{ ...current, weight: 100 }] };
    setDraft(value);
    save(value, `Rolled back to ${current.id}`);
  };

  return (
    <div className='cloudConsolePage cloudConsoleDetailPage'>
      <div className='cloudConsolePageHeader'>
        <div className='cloudConsoleStack cloudConsoleShrink'>
          <Heading as='h1' textStyle='title' className='cloudConsoleLargeTitle cloudConsoleBreak'>{endpoint.name}</Heading>
          <Text textStyle='body-sm' className='cloudConsoleMuted'>{modelName(endpoint.model)} · {endpoint.serving === 'serverless' ? 'serverless' : `${endpoint.replicas} × ${gpuName(endpoint.gpu)}`}</Text>
        </div>
      </div>
      <div className='cloudConsoleGroupedSections'>
        <section className='cloudConsoleGroupedSection' aria-labelledby={`${id}-traffic`}>
          <Text id={`${id}-traffic`} textStyle='label'>Traffic split</Text>
          {next === undefined && <Text textStyle='body-sm' className='cloudConsoleMuted'>{current.id} serves all traffic. Deploy a new version to run a canary.</Text>}
          {next !== undefined && (
            <>
              <SliderField label={`${current.id} · ${next.id}`} value={current.weight} min={0} max={100} step={5} format={(value) => `${current.id} ${value}% · ${next.id} ${100 - value}%`} onChange={split} />
              <div className='cloudConsoleSplitBar' aria-hidden='true'>
                <span style={{ inlineSize: `${current.weight}%` }}>{current.id}</span>
                <span style={{ inlineSize: `${next.weight}%` }}>{next.id}</span>
              </div>
              <div className='cloudConsoleActions'>
                <Button type='button' size='sm' variant='primary' appearance='ghost' disabled={pending} onClick={promote}>
                  <Icon size='sm'><TrophyIcon /></Icon>
                  Promote {next.id}
                </Button>
                <Button type='button' size='sm' variant='secondary' appearance='ghost' disabled={pending} onClick={rollback}>
                  <Icon size='sm'><RotateCcwIcon /></Icon>
                  Roll back to {current.id}
                </Button>
              </div>
            </>
          )}
        </section>
        <section className='cloudConsoleGroupedSection' aria-labelledby={`${id}-scaling`}>
          <Text id={`${id}-scaling`} textStyle='label'>Autoscaling</Text>
          <div className='cloudConsoleFieldGrid'>
            <div className='cloudConsoleField'>
              <Label size='sm' htmlFor={`${id}-min`}>Min replicas</Label>
              <NumberInput id={`${id}-min`} label='Min replicas' min={draft.scaleToZero ? 0 : 1} max={64} value={draft.minReplicas} invalid={rangeInvalid} onChangeValue={(minReplicas) => change({ minReplicas })} />
            </div>
            <div className='cloudConsoleField'>
              <Label size='sm' htmlFor={`${id}-max`}>Max replicas</Label>
              <NumberInput id={`${id}-max`} label='Max replicas' min={1} max={64} value={draft.maxReplicas} invalid={rangeInvalid} onChangeValue={(maxReplicas) => change({ maxReplicas })} />
            </div>
          </div>
          {rangeInvalid && <Text textStyle='caption' role='alert' className='cloudConsoleDangerText'>Min replicas can’t exceed max replicas.</Text>}
          <SwitchRow label='Scale to zero' description='No cost when idle; the first request waits for a cold start of about 40 s' checked={draft.scaleToZero} onChange={(scaleToZero) => change({ scaleToZero, minReplicas: scaleToZero ? 0 : Math.max(1, draft.minReplicas) })} />
          <SliderField label='Target concurrency per replica' value={draft.concurrency} min={1} max={64} format={(value) => `${value} requests`} onChange={(concurrency) => change({ concurrency })} />
          <div className='cloudConsoleField'>
            <Label size='sm' htmlFor={`${id}-rate`}>Rate limit, requests per minute</Label>
            <NumberInput id={`${id}-rate`} label='Rate limit' min={10} max={1_000_000} step={100} value={draft.rateLimit} onChangeValue={(rateLimit) => change({ rateLimit })} />
          </div>
        </section>
        <section className='cloudConsoleGroupedSection'>
          <TryIt endpoint={endpoint} />
        </section>
        <section className='cloudConsoleGroupedSection' aria-labelledby={`${id}-curl`}>
          <Text id={`${id}-curl`} textStyle='label'>Call it</Text>
          <CurlSnippet endpoint={endpoint} />
        </section>
        {failure && (
          <Alert variant='error' role='alert'>
            <AlertIcon><CircleAlertIcon /></AlertIcon>
            <AlertContent>
              <Text>Not updated</Text>
              <Text textStyle='body-sm'>{failure}</Text>
            </AlertContent>
          </Alert>
        )}
      </div>
      <div className='cloudConsoleDeployBar' role='region' aria-label='Save'>
        <Text textStyle='label-sm' className='cloudConsoleGrow' role='status'>{dirty ? 'Unsaved changes' : 'Up to date'}</Text>
        <div className='cloudConsoleActions'>
          <Button type='button' size='sm' variant='secondary' appearance='ghost' disabled={!dirty || pending} onClick={() => setDraft(endpoint)}>Discard</Button>
          <Button type='button' size='sm' disabled={!dirty || pending || rangeInvalid} onClick={() => save(draft, 'Endpoint updated')}>{pending ? 'Saving…' : failure ? 'Try again' : 'Save'}</Button>
        </div>
      </div>
    </div>
  );
}
