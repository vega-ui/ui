import { Button, Skeleton } from '@vega-ui/react';
import { LayersIcon } from '@vega-ui/icons';
import { useConsole } from '../lib/context';
import { kindOf } from '../lib/services';
import { EmptyState, ErrorState } from '../parts/common';
import { EndpointDetails } from './ai/Endpoints';
import { JobDetails } from './ai/Jobs';
import { ClusterPage } from './ClusterPage';
import { DistributionPage } from './DistributionPage';

function Missing() {
  const { navigate } = useConsole();

  return (
    <div className='cloudConsolePage'>
      <EmptyState
        icon={<LayersIcon />}
        title='This service no longer exists'
        description='It was deleted or you followed an old link.'
        action={<Button size='sm' variant='secondary' appearance='ghost' onClick={() => navigate({ page: 'services' })}>All services</Button>}
      />
    </div>
  );
}

function AiDetails({ serviceId }: { serviceId: string }) {
  const { aiData: resource } = useConsole();

  if (resource.state.status === 'loading') {
    return (
      <div className='cloudConsolePage' aria-busy='true'>
        <Skeleton className='cloudConsolePanelSkeleton' />
      </div>
    );
  }

  if (resource.state.status === 'error') {
    return (
      <div className='cloudConsolePage'>
        <ErrorState title='This service could not be loaded' message={resource.state.message} onRetry={resource.retry} />
      </div>
    );
  }

  const data = resource.state.data;
  const endpoint = data.endpoints.find((item) => item.id === serviceId);
  if (endpoint) return <EndpointDetails key={endpoint.id} endpoint={endpoint} onUpdate={resource.update} />;
  const job = data.jobs.find((item) => item.id === serviceId);
  if (job) return <JobDetails job={job} />;
  return <Missing />;
}

interface ServicePageProps {
  serviceId: string
  tab?: string
  onChangeTab(tab: string): void
}

export function ServicePage({ serviceId, tab, onChangeTab }: ServicePageProps) {
  const kind = kindOf(serviceId);
  if (kind === 'cluster') return <ClusterPage clusterId={serviceId} tab={tab} onChangeTab={onChangeTab} />;
  if (kind === 'distribution') return <DistributionPage distributionId={serviceId} tab={tab} onChangeTab={onChangeTab} />;
  if (kind === 'gpu') return <Missing />;
  return <AiDetails serviceId={serviceId} />;
}
