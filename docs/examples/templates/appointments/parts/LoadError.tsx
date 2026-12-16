import { Alert, AlertContent, AlertIcon, Button, Icon, Text } from '@vega-ui/react';
import { CircleAlertIcon, RotateCwIcon } from '@vega-ui/icons';

interface LoadErrorProps {
  title: string
  message: string
  onRetry: () => void
  retrying?: boolean
}

export function LoadError({ title, message, onRetry, retrying }: LoadErrorProps) {
  return (
    <Alert variant='error' className='appointmentsLoadError'>
      <AlertIcon><CircleAlertIcon /></AlertIcon>
      <AlertContent>
        <Text>{title}</Text>
        <Text textStyle='body-sm'>{message}</Text>
      </AlertContent>
      <Button size='sm' variant='secondary' appearance='ghost' onClick={onRetry} disabled={retrying} className='appointmentsAlertAction'>
        <Icon size='xs'><RotateCwIcon /></Icon>
        Retry
      </Button>
    </Alert>
  );
}
