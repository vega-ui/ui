import type { ReactNode } from 'react';
import { Heading, Icon, Text } from '@vega-ui/react';

interface EmptyStateProps {
  icon: ReactNode
  title: string
  children: ReactNode
  action?: ReactNode
}

export function EmptyState({ icon, title, children, action }: EmptyStateProps) {
  return (
    <div className='appointmentsEmpty'>
      <span className='appointmentsEmptyIcon' aria-hidden='true'><Icon size='md'>{icon}</Icon></span>
      <Heading as='h3' textStyle='title-sm'>{title}</Heading>
      <Text textStyle='body-sm' className='appointmentsMuted'>{children}</Text>
      {action}
    </div>
  );
}
