import {
  Alert,
  AlertContent,
  AlertIcon,
  type AlertProps,
  Text,
} from '@vega-ui/react';
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon } from '@vega-ui/icons';
import type { ReactNode } from 'react';

const icons: Record<string, ReactNode> = {
  info: <InfoIcon />,
  success: <CircleCheckIcon />,
  warning: <TriangleAlertIcon />,
  error: <CircleAlertIcon />,
};

export function MyAlert({ variant = 'info', children, ...props }: AlertProps) {
  return (
    <Alert variant={variant} {...props}>
      <AlertIcon>{icons[variant]}</AlertIcon>
      {children}
    </Alert>
  );
}

export default function Recipe() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%' }}>
      <MyAlert>
        <AlertContent>
          <Text>Scheduled maintenance</Text>
          <Text textStyle='body-sm'>The dashboard is read-only on Sunday from 02:00 to 03:00 UTC.</Text>
        </AlertContent>
      </MyAlert>
      <MyAlert variant='success'>
        <AlertContent>
          <Text>Domain verified</Text>
          <Text textStyle='body-sm'>Emails from billing@northwind.io now pass SPF and DKIM checks.</Text>
        </AlertContent>
      </MyAlert>
      <MyAlert variant='warning'>
        <AlertContent>
          <Text>Storage almost full</Text>
          <Text textStyle='body-sm'>You have used 46.2 GB of 50 GB.</Text>
        </AlertContent>
      </MyAlert>
      <MyAlert variant='error'>
        <AlertContent>
          <Text>Card declined</Text>
          <Text textStyle='body-sm'>Update the card to keep your plan.</Text>
        </AlertContent>
      </MyAlert>
    </div>
  );
}
