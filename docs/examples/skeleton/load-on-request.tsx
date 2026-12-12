import { Button, Card, Heading, Skeleton, Text } from '@vega-ui/react';
import { useEffect, useState } from 'react';

interface Project {
  name: string
  description: string
  members: string
  updated: string
}

const placeholder: Project = {
  name: 'Project name',
  description: 'A short description of the project that usually takes about two lines.',
  members: '0 members',
  updated: 'Updated recently',
};

const loaded: Project = {
  name: 'Website redesign',
  description: 'A new marketing site with a shared component library and a faster checkout.',
  members: '8 members',
  updated: 'Updated 2 hours ago',
};

export default function LoadOnRequest() {
  const [project, setProject] = useState<Project | null>(null);
  const [request, setRequest] = useState(0);
  const loading = project === null;
  const shown = project ?? placeholder;

  useEffect(() => {
    const timer = window.setTimeout(() => setProject(loaded), 1500);
    return () => window.clearTimeout(timer);
  }, [request]);

  const reload = () => {
    setProject(null);
    setRequest((current) => current + 1);
  };

  return (
    <div style={{ display: 'grid', justifyItems: 'start', gap: 'var(--spacing-8)', width: '100%', maxWidth: 400 }}>
      <Card aria-busy={loading} style={{ width: '100%', gap: 'var(--spacing-4)' }}>
        <Heading as='h3' textStyle='title'>
          <Skeleton loading={loading}>{shown.name}</Skeleton>
        </Heading>
        <Text asChild textStyle='body'>
          <p style={{ margin: 0 }}>
            <Skeleton loading={loading}>{shown.description}</Skeleton>
          </p>
        </Text>
        <Text textStyle='body-sm' style={{ display: 'flex', gap: 'var(--spacing-6)', color: 'var(--label-secondary)' }}>
          <Skeleton loading={loading}>{shown.members}</Skeleton>
          <Skeleton loading={loading}>{shown.updated}</Skeleton>
        </Text>
      </Card>
      <Button size='sm' variant='secondary' appearance='ghost' disabled={loading} onClick={reload}>
        Reload
      </Button>
    </div>
  );
}
