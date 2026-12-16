import { useId, useState, type FormEvent } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionIcon,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertContent,
  AlertIcon,
  Badge,
  Button,
  Code,
  Drawer,
  DrawerClose,
  DrawerContent,
  Heading,
  HelperText,
  Icon,
  Label,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Progress,
  ProgressTrack,
  Skeleton,
  Slider,
  SliderRange,
  SliderThumb,
  SliderThumbIndicator,
  SliderThumbInput,
  SliderTrack,
  Table,
  TableBody,
  TableData,
  TableHead,
  TableHeading,
  TableRow,
  Text,
} from '@vega-ui/react';
import { ChevronDownIcon, CircleAlertIcon, HistoryIcon, RotateCwIcon, ScalingIcon } from '@vega-ui/icons';
import type { Cluster, Workload } from '../../data';
import { useConsole } from '../../lib/context';
import { useLoader } from '../../lib/useResource';
import { ago, count, dateTime, plural } from '../../format';
import { CloseButton, ErrorState } from '../../parts/common';
import { NumberInput } from '../../parts/fields';

const MAX_REPLICAS = 50;

interface ScaleFormProps {
  cluster: Cluster
  workload: Workload
  onScaled(list: Workload[]): void
}

function ScaleForm({ cluster, workload, onScaled }: ScaleFormProps) {
  const { api, notify } = useConsole();
  const id = useId();
  const max = Math.max(MAX_REPLICAS, workload.replicas);
  const [replicas, setReplicas] = useState(workload.replicas);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');
  const invalid = Number.isNaN(replicas) || replicas < 0 || replicas > max;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (invalid) return;

    setPending(true);
    setFailure('');
    try {
      const list = await api.scaleWorkload(cluster, workload.id, replicas);
      onScaled(list);
      notify({ tone: 'success', title: `${workload.name} scaled to ${replicas}`, description: replicas > workload.replicas ? 'New pods are being scheduled.' : 'Extra pods are terminating gracefully.' });
    } catch (error) {
      setPending(false);
      setFailure(error instanceof Error ? error.message : 'Not scaled.');
    }
  };

  return (
    <form noValidate onSubmit={submit} className='cloudConsoleScaleForm'>
      <Heading as='h3' textStyle='label-lg' id={`${id}-title`} className='cloudConsoleBreak'>Scale {workload.name}</Heading>
      <div className='cloudConsoleField'>
        <Label size='sm' htmlFor={`${id}-count`}>Replicas</Label>
        <NumberInput id={`${id}-count`} label='Replicas' min={0} max={max} value={replicas} onChangeValue={setReplicas} invalid={invalid} describedBy={`${id}-hint`} />
        <Slider size='sm' min={0} max={max} value={Number.isNaN(replicas) ? 0 : replicas} onChangeValue={(next) => setReplicas(next as number)}>
          <SliderTrack><SliderRange /></SliderTrack>
          <SliderThumb>
            <SliderThumbInput aria-label='Replicas' aria-valuetext={`${replicas} replicas`} />
            <SliderThumbIndicator />
          </SliderThumb>
        </Slider>
        <HelperText id={`${id}-hint`} size='sm' invalid={invalid}>
          {invalid ? `Choose between 0 and ${max}.` : `Now ${workload.replicas}. Each replica requests ${workload.cpu.toFixed(1)} vCPU.`}
        </HelperText>
      </div>
      {failure && (
        <Alert variant='error' role='alert'>
          <AlertIcon><CircleAlertIcon /></AlertIcon>
          <AlertContent>
            <Text textStyle='label'>Not scaled</Text>
            <Text textStyle='body-sm'>{failure}</Text>
          </AlertContent>
        </Alert>
      )}
      <div className='cloudConsoleActions cloudConsoleEndActions'>
        <PopoverClose asChild>
          <Button type='button' size='sm' variant='secondary' appearance='ghost'>Cancel</Button>
        </PopoverClose>
        <Button type='submit' size='sm' disabled={pending || invalid || replicas === workload.replicas}>
          {pending ? 'Applying…' : failure ? 'Try again' : 'Apply'}
        </Button>
      </div>
    </form>
  );
}

interface ScaleButtonProps {
  cluster: Cluster
  workload: Workload
  onScaled(list: Workload[]): void
}

function ScaleButton({ cluster, workload, onScaled }: ScaleButtonProps) {
  const [open, setOpen] = useState(false);

  const scaled = (list: Workload[]) => {
    setOpen(false);
    onScaled(list);
  };

  return (
    <Popover placement='bottom-end' open={open} onChangeOpen={setOpen}>
      <PopoverTrigger asChild>
        <Button size='sm' variant='secondary' appearance='transparent' disabled={workload.kind === 'DaemonSet'} aria-label={`Scale ${workload.name}`}>
          <Icon size='sm'><ScalingIcon /></Icon>
          <span className='cloudConsoleHideMobile'>Scale</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent role='dialog' aria-label={`Scale ${workload.name}`} className='cloudConsolePopoverForm'>
        {open && <ScaleForm cluster={cluster} workload={workload} onScaled={scaled} />}
      </PopoverContent>
    </Popover>
  );
}

interface HistoryDrawerProps {
  workload: Workload | null
  onClose(): void
}

function HistoryDrawer({ workload, onClose }: HistoryDrawerProps) {
  const { notify, root } = useConsole();
  const titleId = useId();
  const [shown, setShown] = useState(workload);
  if (workload !== null && workload !== shown) setShown(workload);
  const current = workload ?? shown;

  return (
    <Drawer open={workload !== null} onChangeOpen={(open) => { if (!open) onClose(); }} position='end'>
      <DrawerContent container={root} aria-labelledby={titleId} className='cloudConsoleLayer cloudConsoleNodeDrawer'>
        {current && (
          <div className='cloudConsoleNodeBody'>
            <div className='cloudConsoleDialogHeader'>
              <div className='cloudConsoleStack cloudConsoleShrink'>
                <Heading id={titleId} as='h2' textStyle='title' className='cloudConsoleBreak'>{current.name}</Heading>
                <Text textStyle='body-sm' className='cloudConsoleMuted'>Rollout history · {current.kind}</Text>
              </div>
              <DrawerClose asChild><CloseButton label='Close history' /></DrawerClose>
            </div>
            <Accordion size='sm' defaultExpanded={[String(current.history[0].revision)]} className='cloudConsoleHistory'>
              {current.history.map((revision) => (
                <AccordionItem key={revision.revision} value={String(revision.revision)}>
                  <AccordionHeader as='h3' textStyle='label'>
                    <AccordionTrigger>
                      <span className='cloudConsoleRow cloudConsoleShrink'>
                        <span className='cloudConsoleNumeric'>Revision {revision.revision}</span>
                        {revision.status === 'active' && <Badge variant='success'>Active</Badge>}
                        {revision.status === 'rolled-back' && <Badge variant='warning'>Rolled back</Badge>}
                      </span>
                      <AccordionIcon><ChevronDownIcon /></AccordionIcon>
                    </AccordionTrigger>
                  </AccordionHeader>
                  <AccordionContent>
                    <div className='cloudConsoleRevision'>
                      <Code textStyle='caption' className='cloudConsoleBreak'>{revision.image}</Code>
                      <Text textStyle='caption' className='cloudConsoleMuted'>{dateTime.format(revision.at)} by {revision.author}</Text>
                      {revision.status !== 'active' && (
                        <Button size='sm' variant='secondary' appearance='ghost' className='cloudConsoleSelfStart' onClick={() => notify({ tone: 'loading', title: `Rolling ${current.name} back to revision ${revision.revision}`, description: 'Pods are replaced one at a time.' })}>
                          Roll back to this revision
                        </Button>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
}

export function WorkloadsTab({ cluster }: { cluster: Cluster }) {
  const { api, notify } = useConsole();
  const { state, retry, update } = useLoader(() => api.loadWorkloads(cluster), cluster.id);
  const [history, setHistory] = useState<Workload | null>(null);
  const [restarting, setRestarting] = useState<string | null>(null);

  if (state.status === 'error') return <ErrorState title='Workloads could not be loaded' message={state.message} onRetry={retry} />;

  const restart = async (workload: Workload) => {
    setRestarting(workload.id);
    await api.restartWorkload(cluster, workload.id);
    setRestarting(null);
    notify({ tone: 'success', title: `${workload.name} restarted`, description: `${plural(workload.replicas, 'pod')} replaced one at a time with no downtime.` });
  };

  const workloads = state.status === 'ready' ? state.data : null;

  return (
    <div className='cloudConsoleTableScroll' role='region' aria-label='Workloads' tabIndex={0}>
      <Table className='cloudConsoleTable' aria-busy={workloads === null || undefined}>
        <TableHead>
          <TableRow>
            <TableHeading scope='col'>Workload</TableHeading>
            <TableHeading scope='col'>Replicas</TableHeading>
            <TableHeading scope='col' className='cloudConsoleHideTablet'>Image</TableHeading>
            <TableHeading scope='col' className='cloudConsoleEnd cloudConsoleHideTablet'>Requests</TableHeading>
            <TableHeading scope='col' className='cloudConsoleEnd'><span className='cloudConsoleVisuallyHidden'>Actions</span></TableHeading>
          </TableRow>
        </TableHead>
        <TableBody>
          {workloads === null && Array.from({ length: 6 }, (_, index) => (
            <TableRow key={index}>
              <TableData><div className='cloudConsoleStack'><Text textStyle='label-sm'><Skeleton>api-gateway</Skeleton></Text><Text textStyle='caption'><Skeleton>Deployment</Skeleton></Text></div></TableData>
              <TableData><Skeleton className='cloudConsoleMeterSkeleton' /></TableData>
              <TableData className='cloudConsoleHideTablet'><Skeleton>registry.example/api:2.40.0</Skeleton></TableData>
              <TableData className='cloudConsoleHideTablet'><Skeleton>0.8 vCPU · 512 MB</Skeleton></TableData>
              <TableData />
            </TableRow>
          ))}
          {workloads !== null && workloads.map((workload) => (
            <TableRow key={workload.id}>
              <TableData className='cloudConsoleNameColumn'>
                <div className='cloudConsoleStack'>
                  <Text textStyle='label-sm' className='cloudConsoleTruncate' title={workload.name}>{workload.name}</Text>
                  <Text textStyle='caption' className='cloudConsoleMuted'>{workload.kind} · updated {ago(workload.history[0].at)}</Text>
                </div>
              </TableData>
              <TableData className='cloudConsoleReplicaColumn'>
                <div className='cloudConsoleStack'>
                  <Text textStyle='caption' className={`cloudConsoleNumeric cloudConsoleNoWrap ${workload.ready < workload.replicas ? 'cloudConsoleWarnText' : 'cloudConsoleMuted'}`}>
                    {count.format(workload.ready)} of {count.format(workload.replicas)} ready
                  </Text>
                  <Progress size='sm' value={workload.ready} max={Math.max(1, workload.replicas)} aria-label={`${workload.name} ready replicas`}><ProgressTrack /></Progress>
                </div>
              </TableData>
              <TableData className='cloudConsoleHideTablet cloudConsoleImageColumn'><Code textStyle='caption' className='cloudConsoleImage'>{workload.image.replace('registry.example/', '')}</Code></TableData>
              <TableData className='cloudConsoleEnd cloudConsoleNumeric cloudConsoleNoWrap cloudConsoleMuted cloudConsoleHideTablet'>{workload.cpu.toFixed(1)} vCPU · {count.format(workload.memory)} MB</TableData>
              <TableData className='cloudConsoleEnd'>
                <div className='cloudConsoleRowActions'>
                  <ScaleButton cluster={cluster} workload={workload} onScaled={update} />
                  <Button size='sm' variant='secondary' appearance='transparent' disabled={restarting === workload.id} aria-label={`Restart ${workload.name}`} onClick={() => restart(workload)}>
                    <Icon size='sm'><RotateCwIcon className={restarting === workload.id ? 'cloudConsoleSpin' : undefined} /></Icon>
                    <span className='cloudConsoleHideMobile'>Restart</span>
                  </Button>
                  <Button square size='sm' variant='secondary' appearance='transparent' aria-label={`Rollout history of ${workload.name}`} onClick={() => setHistory(workload)}>
                    <Icon size='sm'><HistoryIcon /></Icon>
                  </Button>
                </div>
              </TableData>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <HistoryDrawer workload={history} onClose={() => setHistory(null)} />
    </div>
  );
}
