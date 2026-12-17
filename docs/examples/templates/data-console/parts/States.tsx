import type { ReactNode } from 'react';
import { Alert, AlertContent, AlertIcon, Button, Heading, Icon, Spinner, Text } from '@vega-ui/react';
import { CircleAlertIcon } from '@vega-ui/icons';

interface ErrorStateProps {
  title: string
  message: string
  onRetry(): void
}

export function ErrorState({ title, message, onRetry }: ErrorStateProps) {
  return (
    <Alert variant='error' role='alert' className='dataConsoleAlert'>
      <AlertIcon><CircleAlertIcon /></AlertIcon>
      <AlertContent>
        <Text>{title}</Text>
        <Text textStyle='body-sm'>{message}</Text>
      </AlertContent>
      <Button size='sm' variant='secondary' appearance='ghost' onClick={onRetry} className='dataConsoleAlertAction'>Retry</Button>
    </Alert>
  );
}

interface EmptyStateProps {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className='dataConsoleEmpty'>
      <span className='dataConsoleEmptyIcon' aria-hidden='true'><Icon size='md'>{icon}</Icon></span>
      <Heading as='h3' textStyle='label-lg'>{title}</Heading>
      <Text textStyle='body-sm' className='dataConsoleMuted'>{description}</Text>
      {action}
    </div>
  );
}

export function LoadingState({ label }: { label: string }) {
  return (
    <div className='dataConsoleEmpty' role='status'>
      <Spinner size={4} aria-label={label} />
    </div>
  );
}
