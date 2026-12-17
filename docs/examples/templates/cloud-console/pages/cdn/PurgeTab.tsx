import { useId, useState, type FormEvent } from 'react';
import { Alert, AlertContent, AlertIcon, Button, Card, Heading, HelperText, Icon, Label, Progress, ProgressTrack, Spinner, Text, TextArea, TextField, TextFieldInput } from '@vega-ui/react';
import { CheckIcon, CircleAlertIcon, XIcon } from '@vega-ui/icons';
import { PURGE_TICKS, invalidLines, type Distribution, type Purge, type PurgeKind } from '../../cdn';
import { useConsole } from '../../lib/context';
import { useLive } from '../../lib/store';
import { ago, plural } from '../../format';
import { CardHeader, CloseButton } from '../../parts/common';
import { Segmented } from '../../parts/controls';
import { ResponsiveDialog } from '../../parts/ResponsiveDialog';

type Mode = Exclude<PurgeKind, 'all'>;

const modeLabels: Record<Mode, string> = { urls: 'URLs', prefix: 'Prefix', tag: 'Tag', prefetch: 'Prefetch' };

const kindLabels: Record<PurgeKind, string> = { urls: 'Purge URLs', prefix: 'Purge prefix', tag: 'Purge tag', all: 'Purge everything', prefetch: 'Prefetch' };

const MAX_LINES = 500;

const isUrlLine = (host: string) => (line: string) => line.startsWith('/') || line.startsWith(`https://${host}/`);

function PurgeStatus({ purge, tick }: { purge: Purge, tick: number }) {
  const progress = Math.min(1, (tick - purge.tick) / PURGE_TICKS);

  if (purge.fails) {
    return (
      <span className='cloudConsoleRow'>
        <span className='cloudConsoleMarker' data-health='critical' aria-hidden='true'><Icon size='2xs'><XIcon /></Icon></span>
        <Text textStyle='caption'>Failed · 3 locations timed out</Text>
      </span>
    );
  }

  if (progress < 1) {
    return (
      <span className='cloudConsoleStack cloudConsoleDeployCell'>
        <span className='cloudConsoleRow'><Spinner size={1} aria-hidden='true' /><Text textStyle='caption' className='cloudConsoleNumeric'>{Math.round(progress * 100)}%</Text></span>
        <Progress size='sm' value={progress * 100} aria-label={`${kindLabels[purge.kind]} progress`}><ProgressTrack /></Progress>
      </span>
    );
  }

  return (
    <span className='cloudConsoleRow'>
      <span className='cloudConsoleMarker' data-health='healthy' aria-hidden='true'><Icon size='2xs'><CheckIcon /></Icon></span>
      <Text textStyle='caption'>Done</Text>
    </span>
  );
}

interface PurgeTabProps {
  distribution: Distribution
  onUpdate(distribution: Distribution): void
}

export function PurgeTab({ distribution, onUpdate }: PurgeTabProps) {
  const { cdn, notify } = useConsole();
  const { tick } = useLive();
  const id = useId();
  const [mode, setMode] = useState<Mode>('urls');
  const [urls, setUrls] = useState('');
  const [prefix, setPrefix] = useState('');
  const [tag, setTag] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');
  const [confirming, setConfirming] = useState(false);

  const lines = urls.split('\n').map((line) => line.trim()).filter((line) => line !== '');
  const badLines = invalidLines(urls, isUrlLine(distribution.name));
  const listMode = mode === 'urls' || mode === 'prefetch';
  const problem = (() => {
    if (listMode && lines.length === 0) return 'Add at least one URL.';
    if (listMode && lines.length > MAX_LINES) return `Up to ${MAX_LINES} URLs per request.`;
    if (listMode && badLines.length > 0) return `${badLines.length === 1 ? 'Line' : 'Lines'} ${badLines.slice(0, 6).join(', ')}${badLines.length > 6 ? '…' : ''}: start with / or https://${distribution.name}/.`;
    if (mode === 'prefix' && !prefix.startsWith('/')) return 'A prefix starts with /.';
    if (mode === 'tag' && !/^[a-z0-9_-]{1,64}$/i.test(tag)) return 'Tags use letters, digits, dashes and underscores.';
    return '';
  })();

  const send = async (kind: PurgeKind, targets: string[]) => {
    setPending(true);
    setFailure('');
    try {
      onUpdate(await cdn.purge(distribution.id, kind, targets, tick));
      setPending(false);
      setSubmitted(false);
      setUrls('');
      setConfirming(false);
      notify({ tone: 'success', title: `${kindLabels[kind]} started`, description: kind === 'all' ? 'Every cached object is invalidated within a minute.' : plural(targets.length, 'target') });
    } catch (error) {
      setPending(false);
      setFailure(error instanceof Error ? error.message : 'The request failed.');
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (problem !== '') return;
    if (listMode) send(mode, lines);
    if (mode === 'prefix') send('prefix', [prefix]);
    if (mode === 'tag') send('tag', [tag]);
  };

  const showProblem = submitted && problem !== '';

  return (
    <div className='cloudConsoleCdnColumns'>
      <div className='cloudConsoleSettingsForm'>
        <Card size='sm' className='cloudConsoleCard' aria-labelledby={`${id}-title`}>
          <CardHeader id={`${id}-title`} title='Invalidate or warm the cache' description='Purged objects are fetched from the origin on the next request. Prefetch loads them into every edge location ahead of traffic.' />
          <form noValidate onSubmit={submit} className='cloudConsoleSettingsForm'>
            <Segmented<Mode> label='Purge by' visibleLabel={false} value={mode} options={(Object.keys(modeLabels) as Mode[]).map((value) => ({ value, label: modeLabels[value] }))} onChange={(next) => { setMode(next); setSubmitted(false); }} />
            {listMode && (
              <div className='cloudConsoleField'>
                <Label size='sm' htmlFor={`${id}-urls`}>{mode === 'prefetch' ? 'URLs to prefetch' : 'URLs to purge'}, one per line</Label>
                <TextArea id={`${id}-urls`} size='sm' rows={6} className='cloudConsoleMono' value={urls} spellCheck={false} placeholder={`/index.html\nhttps://${distribution.name}/static/app.js`} aria-invalid={showProblem || undefined} aria-describedby={`${id}-urls-hint`} onChange={(event) => setUrls(event.target.value)} />
                <HelperText id={`${id}-urls-hint`} size='sm' invalid={showProblem}>{showProblem ? problem : `${plural(lines.length, 'URL')} · up to ${MAX_LINES}`}</HelperText>
              </div>
            )}
            {mode === 'prefix' && (
              <div className='cloudConsoleField'>
                <Label size='sm' htmlFor={`${id}-prefix`}>Path prefix</Label>
                <TextField size='sm'>
                  <TextFieldInput id={`${id}-prefix`} value={prefix} placeholder='/static/' className='cloudConsoleMono' spellCheck={false} aria-invalid={showProblem || undefined} aria-describedby={`${id}-prefix-hint`} onChange={(event) => setPrefix(event.target.value)} />
                </TextField>
                <HelperText id={`${id}-prefix-hint`} size='sm' invalid={showProblem}>{showProblem ? problem : 'Everything under this path is purged.'}</HelperText>
              </div>
            )}
            {mode === 'tag' && (
              <div className='cloudConsoleField'>
                <Label size='sm' htmlFor={`${id}-tag`}>Cache tag</Label>
                <TextField size='sm'>
                  <TextFieldInput id={`${id}-tag`} value={tag} placeholder='product-42' spellCheck={false} aria-invalid={showProblem || undefined} aria-describedby={`${id}-tag-hint`} onChange={(event) => setTag(event.target.value)} />
                </TextField>
                <HelperText id={`${id}-tag-hint`} size='sm' invalid={showProblem}>{showProblem ? problem : 'Matches objects whose origin sent this value in Cache-Tag.'}</HelperText>
              </div>
            )}
            {failure && (
              <Alert variant='error' role='alert'>
                <AlertIcon><CircleAlertIcon /></AlertIcon>
                <AlertContent>
                  <Text>Request not accepted</Text>
                  <Text textStyle='body-sm'>{failure}</Text>
                </AlertContent>
              </Alert>
            )}
            <div className='cloudConsoleActions'>
              <Button variant='primary' appearance='ghost' type='submit' size='sm' disabled={pending}>{pending ? 'Sending…' : failure ? 'Try again' : mode === 'prefetch' ? 'Prefetch' : 'Purge'}</Button>
            </div>
          </form>
        </Card>
        <Card size='sm' className='cloudConsoleCard' aria-labelledby={`${id}-all`}>
          <div className='cloudConsoleSpread'>
            <CardHeader id={`${id}-all`} title='Purge everything' description='Every edge location drops its copy. Expect a spike of origin traffic for a few minutes.' />
            <Button size='sm' variant='secondary' appearance='transparent' className='cloudConsoleDangerText' onClick={() => setConfirming(true)}>Purge everything</Button>
          </div>
        </Card>
      </div>
      <Card size='sm' className='cloudConsoleCard' aria-labelledby={`${id}-history`}>
        <CardHeader id={`${id}-history`} title='History' description='Last 30 days' />
        {distribution.purges.length === 0 && <Text textStyle='body-sm' className='cloudConsoleMuted'>No purges yet.</Text>}
        <ul className='cloudConsolePurgeList'>
          {distribution.purges.map((purge) => (
            <li key={purge.id} className='cloudConsolePurgeRow'>
              <div className='cloudConsoleStack cloudConsoleShrink'>
                <Text textStyle='label-sm'>{kindLabels[purge.kind]}</Text>
                <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleTruncate'>{purge.targets.length === 0 ? 'All objects' : purge.targets.slice(0, 2).join(', ')}{purge.targets.length > 2 ? ` and ${purge.targets.length - 2} more` : ''} · {ago(purge.at)}</Text>
              </div>
              <PurgeStatus purge={purge} tick={tick} />
            </li>
          ))}
        </ul>
      </Card>
      <ResponsiveDialog open={confirming} onChangeOpen={setConfirming} role='alertdialog' aria-labelledby={`${id}-confirm-title`} aria-describedby={`${id}-confirm-text`}>
        <form noValidate onSubmit={(event) => { event.preventDefault(); send('all', []); }}>
          <div className='cloudConsoleDialogHeader'>
            <Heading id={`${id}-confirm-title`} as='h2' textStyle='title'>Purge everything?</Heading>
            <CloseButton type='button' onClick={() => setConfirming(false)} />
          </div>
          <div className='cloudConsoleDialogBody'>
            <Text id={`${id}-confirm-text`} textStyle='body-sm' className='cloudConsoleMuted'>All cached objects for {distribution.name} are invalidated. The origin serves every request until the cache warms up again.</Text>
            {failure && confirming && <Text textStyle='body-sm' role='alert' className='cloudConsoleDangerText'>{failure}</Text>}
          </div>
          <div className='cloudConsoleDialogFooter'>
            <Button type='button' size='sm' variant='secondary' appearance='ghost' onClick={() => setConfirming(false)}>Cancel</Button>
            <Button type='submit' size='sm' className='cloudConsoleDanger' disabled={pending}>{pending ? 'Purging…' : 'Purge everything'}</Button>
          </div>
        </form>
      </ResponsiveDialog>
    </div>
  );
}
