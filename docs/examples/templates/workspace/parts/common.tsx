import { useId, type ReactNode } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Button,
  Card,
  Heading,
  Icon,
  Skeleton,
  Text,
  type ButtonProps,
} from '@vega-ui/react';
import { CircleAlertIcon, RotateCwIcon, XIcon } from '@vega-ui/icons';

export function CloseButton({ label = 'Close', ...props }: ButtonProps & { label?: string }) {
  return (
    <Button square aria-label={label} variant='secondary' appearance='ghost' className='workspaceClose' {...props}>
      <Icon size='xs'><XIcon strokeWidth={2.5} /></Icon>
    </Button>
  );
}

export type StatusTone = 'positive' | 'attention' | 'critical' | 'neutral';

export function Status({ tone, children }: { tone: StatusTone, children: ReactNode }) {
  return (
    <span className='workspaceStatus' data-tone={tone}>
      <span className='workspaceDot' aria-hidden='true' />
      <Text textStyle='body-sm' className='workspaceNoWrap'>{children}</Text>
    </span>
  );
}

interface PageHeaderProps {
  title: string
  description: string
  actions?: ReactNode
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className='workspacePageHeader'>
      <div className='workspaceStack'>
        <Heading as='h1' textStyle='heading-sm'>{title}</Heading>
        <Text textStyle='body-sm' className='workspaceMuted'>{description}</Text>
      </div>
      {actions && <div className='workspaceActions'>{actions}</div>}
    </header>
  );
}

interface PanelProps {
  title: string
  description?: ReactNode
  actions?: ReactNode
  children?: ReactNode
  busy?: boolean
}

export function Panel({ title, description, actions, children, busy }: PanelProps) {
  const titleId = useId();

  return (
    <Card asChild size='sm' appearance='transparent' className='workspacePanel'>
      <section aria-labelledby={titleId} aria-busy={busy || undefined}>
        <div className='workspacePanelHeader'>
          <div className='workspaceStack'>
            <Heading id={titleId} as='h2' textStyle='title-sm'>{title}</Heading>
            {description && <Text textStyle='body-sm' className='workspaceMuted'>{description}</Text>}
          </div>
          {actions && <div className='workspaceActions'>{actions}</div>}
        </div>
        {children}
      </section>
    </Card>
  );
}

interface LoadErrorProps {
  title: string
  message: string
  onRetry(): void
}

export function LoadError({ title, message, onRetry }: LoadErrorProps) {
  return (
    <Alert variant='error' role='alert' className='workspaceLoadError'>
      <AlertIcon><CircleAlertIcon /></AlertIcon>
      <AlertContent>
        <Text>{title}</Text>
        <Text textStyle='body-sm'>{message}</Text>
      </AlertContent>
      <Button size='sm' variant='secondary' appearance='ghost' onClick={onRetry} className='workspaceAlertAction'>
        <Icon size='sm'><RotateCwIcon /></Icon>
        Retry
      </Button>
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
    <div className='workspaceEmpty'>
      <span className='workspaceEmptyIcon' aria-hidden='true'><Icon>{icon}</Icon></span>
      <div className='workspaceStack workspaceEmptyText'>
        <Text textStyle='label'>{title}</Text>
        <Text textStyle='body-sm' className='workspaceMuted'>{description}</Text>
      </div>
      {action}
    </div>
  );
}

interface SaveBarProps {
  dirty: boolean
  saving: boolean
  onDiscard(): void
  label?: string
}

export function SaveBar({ dirty, saving, onDiscard, label = 'Save changes' }: SaveBarProps) {
  if (!dirty) {
    return <Text role='status' className='workspaceVisuallyHidden'>All changes saved</Text>;
  }

  return (
    <div className='workspaceSaveBar'>
      <Text textStyle='body-sm' role='status' className='workspaceMuted'>You have unsaved changes</Text>
      <div className='workspaceActions'>
        <Button type='button' size='sm' variant='secondary' appearance='ghost' disabled={saving} onClick={onDiscard}>Discard</Button>
        <Button type='submit' size='sm' disabled={saving}>{saving ? 'Saving…' : label}</Button>
      </div>
    </div>
  );
}

interface SkeletonPanelProps {
  title: string
  description: string
  rows: number
}

export function SkeletonPanel({ title, description, rows }: SkeletonPanelProps) {
  return (
    <Panel title={title} description={description} busy>
      <div className='workspaceSkeletonRows'>
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className='workspaceSkeletonRow'>
            <Skeleton className='workspaceSkeletonIcon' />
            <div className='workspaceStack'>
              <Text textStyle='label'><Skeleton>Setting title placeholder</Skeleton></Text>
              <Text textStyle='caption'><Skeleton>A longer line that describes the setting</Skeleton></Text>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}
