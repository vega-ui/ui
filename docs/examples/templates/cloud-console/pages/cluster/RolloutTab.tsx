import { useId, useState } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Badge,
  Button,
  Card,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Heading,
  Icon,
  Label,
  Progress,
  ProgressTrack,
  SelectOption,
  Spinner,
  Text,
} from '@vega-ui/react';
import {
  CheckIcon,
  ChevronDownIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CircleDashedIcon,
  OctagonAlertIcon,
  PauseIcon,
  PlayIcon,
  RocketIcon,
  RotateCcwIcon,
  SquareIcon,
  Undo2Icon,
  XIcon,
} from '@vega-ui/icons';
import { LATEST_VERSION, versions, type Cluster } from '../../data';
import { useConsole } from '../../lib/context';
import { useConsoleDispatch, useLive, type BatchStatus, type Rollout, type RolloutCommand } from '../../lib/store';
import { clockTime, count, plural } from '../../format';
import { CardHeader, Dot } from '../../parts/common';
import { SelectField } from '../../parts/fields';

const batchLabels: Record<BatchStatus, string> = {
  pending: 'Waiting',
  draining: 'Draining nodes',
  upgrading: 'Replacing nodes',
  verifying: 'Health checks',
  done: 'Upgraded',
  failed: 'Checks failed',
  reverted: 'Rolled back',
};

const statusText: Record<Rollout['status'], string> = {
  running: 'In progress',
  paused: 'Paused',
  halted: 'Halted',
  cancelled: 'Cancelled',
  'rolling-back': 'Rolling back',
  'rolled-back': 'Rolled back',
  completed: 'Completed',
};

const statusVariant: Record<Rollout['status'], 'info' | 'warning' | 'error' | 'success'> = {
  running: 'info',
  paused: 'warning',
  halted: 'error',
  cancelled: 'warning',
  'rolling-back': 'warning',
  'rolled-back': 'warning',
  completed: 'success',
};

const checks = ['All pods report ready within 90 s', 'p99 latency stays under 500 ms', 'Error rate stays under 1%'];

function BatchIcon({ status }: { status: BatchStatus }) {
  if (status === 'done') return <span className='cloudConsoleMarker' data-health='healthy'><Icon size='2xs'><CheckIcon /></Icon></span>;
  if (status === 'failed') return <span className='cloudConsoleMarker' data-health='critical'><Icon size='2xs'><XIcon /></Icon></span>;
  if (status === 'reverted') return <span className='cloudConsoleMarker' data-health='draining'><Icon size='2xs'><Undo2Icon /></Icon></span>;
  if (status === 'pending') return <span className='cloudConsoleMarker'><Icon size='2xs'><CircleDashedIcon /></Icon></span>;
  return <Spinner size={2} aria-hidden='true' className='cloudConsoleBatchSpinner' />;
}

const phaseProgress: Partial<Record<BatchStatus, number>> = { draining: 0.2, upgrading: 0.55, verifying: 0.85 };

function Batches({ rollout }: { rollout: Rollout }) {
  return (
    <ol className='cloudConsoleBatches'>
      {rollout.batches.map((batch, index) => {
        const progress = phaseProgress[batch.status];
        return (
          <li key={index} className='cloudConsoleBatch' data-status={batch.status} data-current={index === rollout.current || undefined}>
            <BatchIcon status={batch.status} />
            <div className='cloudConsoleStack cloudConsoleShrink'>
              <Text textStyle='label-sm'>Batch {index + 1}</Text>
              <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>{plural(batch.nodes, 'node')} · {batchLabels[batch.status]}</Text>
            </div>
            {progress !== undefined && (
              <Progress size='sm' value={progress * 100} aria-label={`Batch ${index + 1} progress`} className='cloudConsoleBatchProgress'><ProgressTrack /></Progress>
            )}
          </li>
        );
      })}
    </ol>
  );
}

interface HaltNoticeProps {
  rollout: Rollout
  onCommand(command: RolloutCommand): void
}

function HaltNotice({ rollout, onCommand }: HaltNoticeProps) {
  const batch = rollout.current + 1;
  const nodes = rollout.batches[rollout.current]?.nodes ?? 0;

  return (
    <Alert variant='error' role='alert' className='cloudConsoleHalt'>
      <AlertIcon><OctagonAlertIcon /></AlertIcon>
      <AlertContent>
        <Text>Rollout halted on batch {batch}</Text>
        <Text textStyle='body-sm'>
          After the upgrade, {Math.min(2, nodes)} of {plural(nodes, 'node')} reported p99 latency of 840 ms for api-gateway, above the 500 ms limit.
          Upgraded batches keep serving traffic; the rest stay on {rollout.from}.
        </Text>
        <div className='cloudConsoleActions cloudConsoleHaltActions'>
          <Button variant='secondary' appearance='ghost' size='sm' onClick={() => onCommand('retry')}>
            <Icon size='sm'><RotateCcwIcon /></Icon>
            Retry checks
          </Button>
          <Button size='sm' variant='secondary' appearance='ghost' onClick={() => onCommand('skip')}>Continue anyway</Button>
          <Button size='sm' variant='secondary' appearance='ghost' className='cloudConsoleDangerText' onClick={() => onCommand('rollback')}>
            <Icon size='sm'><Undo2Icon /></Icon>
            Roll back to {rollout.from}
          </Button>
        </div>
      </AlertContent>
    </Alert>
  );
}

function Activity({ rollout }: { rollout: Rollout }) {
  const [open, setOpen] = useState(true);

  return (
    <Collapsible open={open} onChangeOpen={setOpen}>
      <CollapsibleTrigger asChild>
        <Button size='sm' variant='secondary' appearance='transparent' className='cloudConsoleCollapsibleTrigger'>
          Activity
          <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>{rollout.events.length}</Text>
          <Icon size='xs' className='cloudConsoleChevron'><ChevronDownIcon /></Icon>
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ol className='cloudConsoleEventList cloudConsoleActivityList'>
          {rollout.events.map((event) => (
            <li key={event.id} className='cloudConsoleEvent'>
              <Dot health={event.tone} />
              <Text textStyle='body-sm' className='cloudConsoleTruncate'>{event.text}</Text>
              <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>{clockTime.format(event.at)}</Text>
            </li>
          ))}
        </ol>
      </CollapsibleContent>
    </Collapsible>
  );
}

function RolloutProgress({ rollout }: { rollout: Rollout }) {
  const dispatch = useConsoleDispatch();
  const { connection } = useLive();
  const done = rollout.batches.filter((batch) => batch.status === 'done').length;
  const nodesDone = rollout.batches.filter((batch) => batch.status === 'done').reduce((sum, batch) => sum + batch.nodes, 0);
  const total = rollout.batches.reduce((sum, batch) => sum + batch.nodes, 0);
  const active = rollout.status === 'running' || rollout.status === 'paused' || rollout.status === 'halted';
  const finished = rollout.status === 'completed' || rollout.status === 'rolled-back' || rollout.status === 'cancelled';
  const command = (next: RolloutCommand) => dispatch({ type: 'rollout', clusterId: rollout.clusterId, command: next });

  return (
    <div className='cloudConsoleRollout'>
      <Card size='sm' className='cloudConsoleCard' data-stale={connection !== 'live' || undefined}>
        <div className='cloudConsoleCardHeader'>
          <div className='cloudConsoleStack cloudConsoleShrink'>
            <div className='cloudConsoleRow cloudConsoleWrap'>
              <Heading as='h2' textStyle='label-lg' className='cloudConsoleNumeric'>{rollout.from} → {rollout.to}</Heading>
              <Badge variant={statusVariant[rollout.status]}>{statusText[rollout.status]}</Badge>
            </div>
            <Text textStyle='body-sm' className='cloudConsoleMuted cloudConsoleNumeric' role='status'>
              {count.format(nodesDone)} of {plural(total, 'node')} upgraded · {done} of {plural(rollout.batches.length, 'batch', 'batches')} · started {clockTime.format(rollout.startedAt)}
            </Text>
          </div>
          <div className='cloudConsoleActions'>
            {rollout.status === 'running' && (
              <Button size='sm' variant='secondary' appearance='ghost' onClick={() => command('pause')}>
                <Icon size='sm'><PauseIcon /></Icon>
                Pause
              </Button>
            )}
            {rollout.status === 'paused' && (
              <Button size='sm' variant='secondary' appearance='ghost' onClick={() => command('resume')}>
                <Icon size='sm'><PlayIcon /></Icon>
                Resume
              </Button>
            )}
            {active && (
              <Button size='sm' variant='secondary' appearance='ghost' onClick={() => command('cancel')}>
                <Icon size='sm'><SquareIcon /></Icon>
                Cancel
              </Button>
            )}
            {(active || rollout.status === 'cancelled') && done > 0 && (
              <Button size='sm' variant='secondary' appearance='ghost' className='cloudConsoleDangerText' onClick={() => command('rollback')}>
                <Icon size='sm'><Undo2Icon /></Icon>
                Roll back
              </Button>
            )}
            {finished && <Button size='sm' variant='secondary' appearance='ghost' onClick={() => command('dismiss')}>Dismiss</Button>}
          </div>
        </div>
        <Progress size='sm' value={total === 0 ? 0 : (nodesDone / total) * 100} aria-label='Upgrade progress' className='cloudConsoleRolloutBar' data-status={rollout.status}><ProgressTrack /></Progress>
        {rollout.status === 'halted' && <HaltNotice rollout={rollout} onCommand={command} />}
        {rollout.status === 'completed' && (
          <Alert variant='success' role='status'>
            <AlertIcon><CircleCheckIcon /></AlertIcon>
            <AlertContent>
              <Text>{rollout.clusterName} runs {rollout.to}</Text>
              <Text textStyle='body-sm'>Every batch passed health checks. No further action is needed.</Text>
            </AlertContent>
          </Alert>
        )}
        <Batches rollout={rollout} />
      </Card>
      <Card size='sm' className='cloudConsoleCard'>
        <Activity rollout={rollout} />
      </Card>
    </div>
  );
}

function StartUpgrade({ cluster }: { cluster: Cluster }) {
  const { api } = useConsole();
  const dispatch = useConsoleDispatch();
  const id = useId();
  const targets = versions.filter((version) => version.localeCompare(cluster.version, 'en', { numeric: true }) > 0);
  const [target, setTarget] = useState(targets[0] ?? LATEST_VERSION);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');
  const batches = cluster.nodeCount > 1_000 ? 16 : Math.min(cluster.nodeCount, 6);
  const perBatch = Math.ceil(cluster.nodeCount / Math.max(1, batches));

  if (targets.length === 0) {
    return (
      <Card size='sm' className='cloudConsoleCard cloudConsoleUpToDate'>
        <CircleCheckIcon width='1.5em' height='1.5em' className='cloudConsoleSuccessIcon' aria-hidden='true' />
        <div className='cloudConsoleStack'>
          <Heading as='h2' textStyle='label-lg'>{cluster.name} is up to date</Heading>
          <Text textStyle='body-sm' className='cloudConsoleMuted'>It runs {cluster.version}, the latest version. New versions appear here with release notes.</Text>
        </div>
      </Card>
    );
  }

  const start = async () => {
    setPending(true);
    setFailure('');
    try {
      await api.startUpgrade(cluster, target);
      dispatch({ type: 'start-rollout', cluster, to: target });
    } catch (error) {
      setPending(false);
      setFailure(error instanceof Error ? error.message : 'The upgrade did not start.');
    }
  };

  return (
    <Card size='sm' className='cloudConsoleCard cloudConsoleStartUpgrade'>
      <CardHeader title='Rolling update' description={`Nodes are drained, replaced and checked in batches. Traffic keeps flowing; ${cluster.name} never loses more than one batch of capacity.`} />
      {cluster.health === 'offline' && (
        <Alert variant='warning'>
          <AlertIcon><CircleAlertIcon /></AlertIcon>
          <AlertContent>
            <Text>The cluster is offline</Text>
            <Text textStyle='body-sm'>Bring it back online before upgrading.</Text>
          </AlertContent>
        </Alert>
      )}
      <div className='cloudConsoleUpgradeGrid'>
        <div className='cloudConsoleField'>
          <Label size='sm' htmlFor={`${id}-version`}>Target version</Label>
          <SelectField<string> id={`${id}-version`} value={target} onChangeValue={(next) => setTarget(next ?? target)} display={target}>
            {targets.map((version) => (
              <SelectOption key={version} value={version} label={version} className='cloudConsoleOptionSplit'>
                <span>{version}</span>
                {version === LATEST_VERSION && <Text textStyle='caption' className='cloudConsoleOptionHint'>Latest</Text>}
              </SelectOption>
            ))}
          </SelectField>
        </div>
        <div className='cloudConsoleStack'>
          <Text textStyle='caption' className='cloudConsoleMuted'>Plan</Text>
          <Text textStyle='body-sm' className='cloudConsoleNumeric'>{plural(batches, 'batch', 'batches')} of about {plural(perBatch, 'node')}</Text>
        </div>
        <div className='cloudConsoleStack'>
          <Text textStyle='caption' className='cloudConsoleMuted'>Current</Text>
          <Text textStyle='body-sm' className='cloudConsoleNumeric'>{cluster.version}</Text>
        </div>
      </div>
      <div className='cloudConsoleField'>
        <Text textStyle='label-sm'>Health checks after each batch</Text>
        <ul className='cloudConsoleChecks'>
          {checks.map((check) => (
            <li key={check} className='cloudConsoleRow'>
              <CircleCheckIcon width='1em' height='1em' className='cloudConsoleMuted' aria-hidden='true' />
              <Text textStyle='body-sm'>{check}</Text>
            </li>
          ))}
        </ul>
        <Text textStyle='caption' className='cloudConsoleMuted'>If a check fails, the rollout halts and asks you what to do.</Text>
      </div>
      {failure && (
        <Alert variant='error' role='alert'>
          <AlertIcon><CircleAlertIcon /></AlertIcon>
          <AlertContent>
            <Text>Upgrade not started</Text>
            <Text textStyle='body-sm'>{failure}</Text>
          </AlertContent>
        </Alert>
      )}
      <div className='cloudConsoleActions'>
        <Button variant='primary' appearance='ghost' size='sm' disabled={pending || cluster.health === 'offline'} onClick={start}>
          <Icon size='sm'><RocketIcon /></Icon>
          {pending ? 'Running preflight checks…' : failure ? 'Try again' : `Start upgrade to ${target}`}
        </Button>
      </div>
    </Card>
  );
}

export function RolloutTab({ cluster }: { cluster: Cluster }) {
  const { rollouts } = useLive();
  const rollout = rollouts[cluster.id];

  if (rollout === undefined) return <StartUpgrade cluster={cluster} />;
  return <RolloutProgress rollout={rollout} />;
}

