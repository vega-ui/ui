import type { CSSProperties, ReactNode } from 'react';
import { Alert, AlertContent, AlertIcon, Button, Heading, Icon, Spinner, Text, type ButtonProps } from '@vega-ui/react';
import { CircleAlertIcon, RotateCwIcon, XIcon } from '@vega-ui/icons';
import type { Health, Severity } from '../data';

const closeStyle = { flexShrink: 0, '--button-size': '24px', '--button-br-ratio': 0.5 } as CSSProperties;

type CloseButtonProps = Omit<ButtonProps, 'square' | 'children'> & { label?: string };

export function CloseButton({ label = 'Close', style, ...props }: CloseButtonProps) {
  return (
    <Button square aria-label={label} variant='secondary' appearance='ghost' style={{ ...closeStyle, ...style }} {...props}>
      <Icon size='xs'><XIcon strokeWidth={2.5} /></Icon>
    </Button>
  );
}

interface PageHeaderProps {
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
}

export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <div className='cloudConsolePageHeader'>
      <div className='cloudConsoleStack cloudConsoleShrink'>
        <Heading as='h1' textStyle='title' className='cloudConsoleClamp'>{title}</Heading>
        {description && <Text textStyle='body-sm' className='cloudConsoleMuted'>{description}</Text>}
      </div>
      {children && <div className='cloudConsoleActions'>{children}</div>}
    </div>
  );
}

interface CardHeaderProps {
  id?: string
  title: string
  description?: ReactNode
  action?: ReactNode
}

export function CardHeader({ id, title, description, action }: CardHeaderProps) {
  return (
    <div className='cloudConsoleCardHeader'>
      <div className='cloudConsoleStack cloudConsoleShrink'>
        <Heading id={id} as='h2' textStyle='label-lg'>{title}</Heading>
        {description && <Text textStyle='body-sm' className='cloudConsoleMuted'>{description}</Text>}
      </div>
      {action}
    </div>
  );
}

interface ErrorStateProps {
  title: string
  message: string
  onRetry(): void
}

export function ErrorState({ title, message, onRetry }: ErrorStateProps) {
  return (
    <Alert variant='error' role='alert' className='cloudConsoleAlert'>
      <AlertIcon><CircleAlertIcon /></AlertIcon>
      <AlertContent>
        <Text>{title}</Text>
        <Text textStyle='body-sm'>{message}</Text>
      </AlertContent>
      <Button size='sm' variant='secondary' appearance='ghost' className='cloudConsoleAlertAction' onClick={onRetry}>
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
    <div className='cloudConsoleEmpty'>
      <span className='cloudConsoleEmptyIcon' aria-hidden='true'><Icon size='md'>{icon}</Icon></span>
      <Heading as='h3' textStyle='label-lg'>{title}</Heading>
      <Text textStyle='body-sm' className='cloudConsoleMuted cloudConsoleEmptyText'>{description}</Text>
      {action && <div className='cloudConsoleEmptyAction'>{action}</div>}
    </div>
  );
}

export function LoadingState({ label }: { label: string }) {
  return (
    <div className='cloudConsoleEmpty' role='status'>
      <Spinner size={4} aria-label={label} />
    </div>
  );
}

export const healthLabels: Record<Health, string> = {
  healthy: 'Running',
  warning: 'Needs attention',
  critical: 'Not responding',
  draining: 'Updating',
  offline: 'Stopped',
};

interface StatusProps {
  health: Health
  label?: string
}

export function Status({ health, label }: StatusProps) {
  return (
    <span className='cloudConsoleStatus' data-health={health}>
      <span className='cloudConsoleDot' aria-hidden='true' />
      <Text textStyle='body-sm' className='cloudConsoleTruncate'>{label ?? healthLabels[health]}</Text>
    </span>
  );
}

export function Dot({ health }: { health: Health }) {
  return <span className='cloudConsoleDot' data-health={health} aria-hidden='true' />;
}

export interface InfoItem {
  label: string
  value: ReactNode
}

export function InfoList({ items, label }: { items: InfoItem[], label?: string }) {
  return (
    <dl className='cloudConsoleInfoList' aria-label={label}>
      {items.map((item) => (
        <div key={item.label} className='cloudConsoleInfoRow'>
          <Text asChild textStyle='body-sm'><dt>{item.label}</dt></Text>
          <Text asChild textStyle='body-sm' className='cloudConsoleNumeric'><dd>{item.value}</dd></Text>
        </div>
      ))}
    </dl>
  );
}

export const severityVariant: Record<Severity, 'error' | 'warning' | 'info'> = {
  sev1: 'error',
  sev2: 'warning',
  sev3: 'info',
};
