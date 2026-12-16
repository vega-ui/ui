import type { ReactNode } from 'react';
import { Heading, Text } from '@vega-ui/react';

interface CardHeaderProps {
  id?: string
  title: string
  description?: ReactNode
  action?: ReactNode
}

export function CardHeader({ id, title, description, action }: CardHeaderProps) {
  return (
    <div className='dataConsoleCardHeader'>
      <div className='dataConsoleCardTitle'>
        <Heading id={id} as='h2' textStyle='label-lg'>{title}</Heading>
        {description && <Text textStyle='body-sm' className='dataConsoleMuted'>{description}</Text>}
      </div>
      {action}
    </div>
  );
}

interface PageHeaderProps {
  title: string
  description: ReactNode
  children?: ReactNode
}

export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <div className='dataConsolePageHeader'>
      <div className='dataConsolePageTitle'>
        <Heading as='h1' textStyle='title'>{title}</Heading>
        <Text textStyle='body-sm' className='dataConsoleMuted'>{description}</Text>
      </div>
      {children && <div className='dataConsolePageActions'>{children}</div>}
    </div>
  );
}
