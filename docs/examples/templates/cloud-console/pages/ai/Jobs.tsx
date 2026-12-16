import { Heading, Progress, ProgressTrack, Text } from '@vega-ui/react';
import { gpuName, jobProgress, lossHistory, modelName, type Job, type JobKind } from '../../ai';
import { useLive } from '../../lib/store';
import { count, decimal, duration } from '../../format';
import { InfoList } from '../../parts/common';
import { LineChart } from '../../parts/LineChart';
import { LogsTab } from '../cluster/LogsTab';

const kindLabels: Record<JobKind, string> = { 'fine-tune': 'Fine-tune', training: 'Training on Slurm', batch: 'Batch inference' };

export function JobDetails({ job }: { job: Job }) {
  const { tick } = useLive();
  const progress = jobProgress(job, tick);
  const losses = lossHistory(job, tick);

  return (
    <div className='cloudConsolePage cloudConsoleDetailPage cloudConsoleClusterFill'>
      <div className='cloudConsolePageHeader'>
        <div className='cloudConsoleStack cloudConsoleShrink'>
          <Heading as='h1' textStyle='title' className='cloudConsoleLargeTitle cloudConsoleBreak'>{job.name}</Heading>
          <Text textStyle='body-sm' className='cloudConsoleMuted'>{kindLabels[job.kind]} · {modelName(job.model)} · {job.gpus} × {gpuName(job.gpu).split(' ·')[0]}</Text>
        </div>
      </div>
      <div className='cloudConsoleJobOverview'>
        <div className='cloudConsoleGroupedSection'>
          {(job.status === 'running' || job.status === 'failed') && <Progress size='sm' value={progress.fraction * 100} aria-label={`${job.name} progress`}><ProgressTrack /></Progress>}
          <InfoList
            label='Job facts'
            items={[
              { label: job.kind === 'batch' ? 'Items' : 'Steps', value: `${count.format(progress.step)} of ${count.format(job.totalSteps)}` },
              { label: 'Epochs', value: job.kind === 'batch' ? '—' : String(job.epochs) },
              { label: 'Time left', value: progress.eta > 0 ? duration(progress.eta) : '—' },
              { label: 'GPU-hours', value: count.format(Math.round(progress.hours)) },
            ]}
          />
        </div>
        {job.kind !== 'batch' && job.status !== 'queued' && (
          <div className='cloudConsoleGroupedSection'>
            <LineChart
              title='Training loss'
              summary={losses[losses.length - 1] < losses[0] ? 'Going down as expected' : 'Not improving'}
              values={losses}
              max={3}
              tone='purple'
              format={(value) => `loss ${decimal.format(value)}`}
            />
          </div>
        )}
      </div>
      <LogsTab cluster={{ seed: job.seed, name: job.name, health: job.status === 'running' ? 'healthy' : 'offline' }} />
    </div>
  );
}
