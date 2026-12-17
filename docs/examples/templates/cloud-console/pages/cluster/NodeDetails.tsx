import { useId, useState, type CSSProperties, type ReactNode } from 'react';
import {
  Button,
  Code,
  Drawer,
  DrawerClose,
  DrawerContent,
  Heading,
  Icon,
  Progress,
  ProgressTrack,
  Sheet,
  SheetClose,
  SheetContent,
  SheetHandle,
  Text,
} from '@vega-ui/react';
import { BanIcon, PlayIcon, PowerIcon, TerminalIcon, WavesIcon } from '@vega-ui/icons';
import { machineTypes, podsOn, wave, type Cluster, type ClusterNode } from '../../data';
import { useConsole } from '../../lib/context';
import { nodeHealthOf, useConsoleDispatch, useLive } from '../../lib/store';
import { percent, plural } from '../../format';
import { HISTORY, Sparkline } from '../../parts/charts';
import { CloseButton, Status } from '../../parts/common';

const series = (seed: number, tick: number, base: number, spread: number, offline: boolean) => (
  Array.from({ length: HISTORY + 2 }, (_, index) => (offline ? 0 : wave(seed, tick - HISTORY - 1 + index, base, spread)))
);

interface ChartProps {
  label: string
  values: number[]
  tick: number
}

function Chart({ label, values, tick }: ChartProps) {
  const now = values[values.length - 1];

  return (
    <div className='cloudConsoleNodeChart'>
      <div className='cloudConsoleSpread'>
        <Text textStyle='caption' className='cloudConsoleMuted'>{label}</Text>
        <Text textStyle='label-sm' className='cloudConsoleNumeric cloudConsoleLiveValue'>{percent.format(now)}</Text>
      </div>
      <Sparkline series={[values]} tick={tick} label={`${label} over the last minute, now ${percent.format(now)}`} className='cloudConsoleNodeSpark' />
    </div>
  );
}

interface NodeBodyProps {
  cluster: Cluster
  node: ClusterNode
  titleId: string
  close: ReactNode
  onConsole(node: ClusterNode): void
}

function NodeBody({ cluster, node, titleId, close, onConsole }: NodeBodyProps) {
  const { api, notify } = useConsole();
  const dispatch = useConsoleDispatch();
  const { tick, pulse, drains, connection } = useLive();
  const override = pulse.overrides[node.id];
  const health = nodeHealthOf(node.health, override);
  const offline = health === 'offline';
  const drain = drains[node.id];
  const cordoned = override?.cordoned === true;
  const drained = override?.drained === true;
  const machine = machineTypes.find((item) => item.id === node.machine) ?? machineTypes[1];
  const pods = drained ? [] : podsOn(node);

  const act = async (action: 'cordon' | 'uncordon' | 'drain' | 'reboot') => {
    await api.nodeAction(action);
    dispatch({ type: 'node', nodeId: node.id, action, pods: node.pods });
    if (action === 'drain') notify({ tone: 'loading', title: `Draining ${node.id}`, description: `Moving ${plural(node.pods, 'pod')} to other nodes.` });
    if (action === 'reboot') notify({ tone: 'info', title: `Rebooting ${node.id}`, description: 'It rejoins the cluster in about a minute.' });
    if (action === 'cordon') notify({ tone: 'success', title: `${node.id} cordoned`, description: 'No new pods are scheduled on it.' });
    if (action === 'uncordon') notify({ tone: 'success', title: `${node.id} accepts pods again` });
  };

  const facts = [
    { label: 'Zone', value: node.zone },
    { label: 'Rack', value: node.rack },
    { label: 'Machine', value: `${machine.label} · ${machine.cpu} vCPU · ${machine.memory} GB` },
    { label: 'Internal IP', value: node.ip },
    { label: 'Uptime', value: offline ? '—' : plural(node.uptimeDays, 'day') },
    { label: 'Cluster', value: cluster.name },
  ];

  return (
    <div className='cloudConsoleNodeBody' data-stale={connection !== 'live' || undefined}>
      <div className='cloudConsoleDialogHeader cloudConsoleNodeHeader'>
        <div className='cloudConsoleStack cloudConsoleShrink'>
          <Heading id={titleId} as='h2' textStyle='title'>{node.id}</Heading>
          <span className='cloudConsoleRow'>
            <Status health={health} label={cordoned && !drain ? `${drained ? 'Drained' : 'Cordoned'}` : undefined} />
          </span>
        </div>
        {close}
      </div>
      <div className='cloudConsoleNodeCharts' style={{ '--spark-color': 'var(--color-primary-500)' } as CSSProperties}>
        <Chart label='CPU' values={series(node.seed, tick, node.cpuBase, 0.12, offline)} tick={tick} />
        <Chart label='Memory' values={series(node.seed + 1, tick, node.memoryBase, 0.05, offline)} tick={tick} />
      </div>
      {drain && (
        <div className='cloudConsoleField' role='status'>
          <div className='cloudConsoleSpread'>
            <Text textStyle='label-sm'>Draining</Text>
            <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>{drain.moved} of {plural(drain.total, 'pod')} moved</Text>
          </div>
          <Progress size='sm' value={drain.moved} max={drain.total} aria-label='Drain progress'><ProgressTrack /></Progress>
        </div>
      )}
      <div className='cloudConsoleNodeActions'>
        <Button size='sm' variant='secondary' appearance='ghost' disabled={offline || drain !== undefined} onClick={() => act(cordoned ? 'uncordon' : 'cordon')}>
          <Icon size='sm'>{cordoned ? <PlayIcon /> : <BanIcon />}</Icon>
          {cordoned ? 'Uncordon' : 'Cordon'}
        </Button>
        <Button size='sm' variant='secondary' appearance='ghost' disabled={offline || drain !== undefined || drained} onClick={() => act('drain')}>
          <Icon size='sm'><WavesIcon /></Icon>
          Drain
        </Button>
        <Button size='sm' variant='secondary' appearance='ghost' disabled={offline} onClick={() => act('reboot')}>
          <Icon size='sm'><PowerIcon /></Icon>
          Reboot
        </Button>
        <Button size='sm' variant='primary' appearance='ghost' disabled={offline} onClick={() => onConsole(node)}>
          <Icon size='sm'><TerminalIcon /></Icon>
          Console
        </Button>
      </div>
      <dl className='cloudConsoleFacts'>
        {facts.map((fact) => (
          <div key={fact.label} className='cloudConsoleFact'>
            <Text asChild textStyle='caption' className='cloudConsoleMuted'><dt>{fact.label}</dt></Text>
            <Text asChild textStyle='body-sm' className='cloudConsoleBreak cloudConsoleNumeric'><dd>{fact.value}</dd></Text>
          </div>
        ))}
      </dl>
      <div className='cloudConsoleField'>
        <Heading as='h3' textStyle='label-sm'>Labels</Heading>
        <div className='cloudConsoleRow cloudConsoleWrap'>
          {node.labels.map((label) => <Code key={label} textStyle='caption' className='cloudConsoleLabelChip'>{label}</Code>)}
        </div>
      </div>
      <div className='cloudConsoleField'>
        <div className='cloudConsoleSpread'>
          <Heading as='h3' textStyle='label-sm'>Pods</Heading>
          <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>{drained ? 'None, node is drained' : `${pods.length} of ${node.pods} shown`}</Text>
        </div>
        <ul className='cloudConsolePodList'>
          {pods.map((pod) => (
            <li key={pod.id} className='cloudConsolePod'>
              <Text textStyle='body-sm' className='cloudConsoleTruncate cloudConsoleMono'>{pod.id}</Text>
              <Text textStyle='caption' className={pod.restarts > 0 ? 'cloudConsoleWarnText cloudConsoleNoWrap' : 'cloudConsoleMuted cloudConsoleNoWrap'}>
                {pod.restarts > 0 ? plural(pod.restarts, 'restart') : 'Running'}
              </Text>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

interface NodeDetailsProps {
  cluster: Cluster
  node: ClusterNode | null
  onClose(): void
  onConsole(node: ClusterNode): void
}

export function NodeDetails({ cluster, node, onClose, onConsole }: NodeDetailsProps) {
  const { layout, root } = useConsole();
  const titleId = useId();
  const [shown, setShown] = useState(node);
  const open = node !== null;
  if (node !== null && node !== shown) setShown(node);
  const current = node ?? shown;
  const changeOpen = (next: boolean) => {
    if (!next) onClose();
  };

  if (layout === 'mobile') {
    return (
      <Sheet open={open} onChangeOpen={changeOpen} snapPoints={[0.6, 1]}>
        <SheetContent container={root} aria-labelledby={titleId} className='cloudConsoleLayer cloudConsoleNodeSheet'>
          <SheetHandle aria-label='Resize node details' />
          {current && <NodeBody cluster={cluster} node={current} titleId={titleId} onConsole={onConsole} close={<SheetClose asChild><CloseButton label='Close node details' /></SheetClose>} />}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Drawer open={open} onChangeOpen={changeOpen} position='end'>
      <DrawerContent container={root} aria-labelledby={titleId} className='cloudConsoleLayer cloudConsoleNodeDrawer'>
        {current && <NodeBody cluster={cluster} node={current} titleId={titleId} onConsole={onConsole} close={<DrawerClose asChild><CloseButton label='Close node details' /></DrawerClose>} />}
      </DrawerContent>
    </Drawer>
  );
}
