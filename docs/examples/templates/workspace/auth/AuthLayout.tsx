import type { ReactNode } from 'react';
import { Card, Heading, Text } from '@vega-ui/react';

interface AuthLayoutProps {
  titleId: string
  title: string
  description: ReactNode
  children: ReactNode
  footer?: ReactNode
  wide?: boolean
}

export function AuthLayout({ titleId, title, description, children, footer, wide }: AuthLayoutProps) {
  return (
    <div className='workspaceAuth'>
      <div className='workspaceAuthColumn' data-wide={wide || undefined}>
        <div className='workspaceAuthBrand'>
          <span className='workspaceLogo' aria-hidden='true'>W</span>
          <Text textStyle='label'>Workspace</Text>
        </div>
        <Card asChild size='md' appearance='transparent' className='workspaceAuthCard'>
          <section aria-labelledby={titleId}>
            <div className='workspaceStack'>
              <Heading id={titleId} as='h1' textStyle='title'>{title}</Heading>
              <Text textStyle='body-sm' className='workspaceMuted'>{description}</Text>
            </div>
            {children}
          </section>
        </Card>
        {footer && <div className='workspaceAuthFooter'>{footer}</div>}
      </div>
    </div>
  );
}
