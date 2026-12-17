import type { ReactNode } from 'react';
import { Alert, AlertContent, AlertIcon, Button, Heading, Icon, Text } from '@vega-ui/react';
import { CircleAlertIcon, RotateCwIcon } from '@vega-ui/icons';

interface LoadErrorProps {
  title: string
  description: string
  onRetry(): void
}

export function LoadError({ title, description, onRetry }: LoadErrorProps) {
  return (
    <Alert variant='error' className='storeLoadError'>
      <AlertIcon><CircleAlertIcon /></AlertIcon>
      <AlertContent>
        <Text>{title}</Text>
        <Text textStyle='body-sm'>{description}</Text>
      </AlertContent>
      <Button size='sm' variant='secondary' appearance='ghost' className='storeAlertAction' onClick={onRetry}>
        <Icon size='xs'><RotateCwIcon /></Icon>
        Retry
      </Button>
    </Alert>
  );
}

interface EmptyStateProps {
  icon: ReactNode
  title: string
  description: ReactNode
  children?: ReactNode
}

export function EmptyState({ icon, title, description, children }: EmptyStateProps) {
  return (
    <div className='storeEmpty'>
      <span className='storeEmptyIcon' aria-hidden>
        <Icon size='md'>{icon}</Icon>
      </span>
      <div className='storeEmptyText'>
        <Heading as='h2' textStyle='title'>{title}</Heading>
        <Text textStyle='body-sm' className='storeMuted'>{description}</Text>
      </div>
      {children && <div className='storeEmptyActions'>{children}</div>}
    </div>
  );
}
