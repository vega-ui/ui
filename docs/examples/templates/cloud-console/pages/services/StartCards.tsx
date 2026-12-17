import type { ReactNode } from 'react';
import { Button } from '@vega-ui/react';
import { CpuIcon, GlobeIcon, ServerIcon, SparklesIcon, WandSparklesIcon } from '@vega-ui/icons';
import { useConsole, type CreateKind } from '../../lib/context';
import { EmptyState } from '../../parts/common';

interface Start {
  kind: CreateKind
  icon: ReactNode
  title: string
  description: string
  action: string
}

const starts: Start[] = [
  { kind: 'cluster', icon: <ServerIcon />, title: 'Run containers', description: 'A managed cluster with autoscaling and rolling updates.', action: 'Create cluster' },
  { kind: 'distribution', icon: <GlobeIcon />, title: 'Serve a site faster', description: 'Cache your site or API at edge locations close to your users.', action: 'Add CDN' },
  { kind: 'model', icon: <SparklesIcon />, title: 'Run a model', description: 'Serve an open model on GPUs or pay per token.', action: 'Deploy model' },
  { kind: 'fine-tune', icon: <WandSparklesIcon />, title: 'Teach a model', description: 'Fine-tune an open model on your own examples.', action: 'New fine-tune' },
  { kind: 'gpu', icon: <CpuIcon />, title: 'Train on GPUs', description: 'A GPU cluster with Slurm or Kubernetes for your own jobs.', action: 'Launch GPU cluster' },
];

export function StartCards({ count = starts.length }: { count?: number }) {
  const { create } = useConsole();

  return (
    <div className='cloudConsoleStartCards'>
      {starts.slice(0, count).map((start) => (
        <EmptyState
          key={start.kind}
          icon={start.icon}
          title={start.title}
          description={start.description}
          action={<Button size='sm' variant='primary' appearance='ghost' onClick={() => create(start.kind)}>{start.action}</Button>}
        />
      ))}
    </div>
  );
}
