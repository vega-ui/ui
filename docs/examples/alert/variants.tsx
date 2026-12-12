import { Alert, AlertContent, AlertIcon, Text } from '@vega-ui/react';
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon } from '@vega-ui/icons';

export default function Variants() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 560 }}>
      <Alert variant='info'>
        <AlertIcon><InfoIcon /></AlertIcon>
        <AlertContent>
          <Text>Scheduled maintenance</Text>
          <Text textStyle='body-sm'>The dashboard will be read-only on Sunday from 02:00 to 03:00 UTC.</Text>
        </AlertContent>
      </Alert>
      <Alert variant='success'>
        <AlertIcon><CircleCheckIcon /></AlertIcon>
        <AlertContent>
          <Text>Domain verified</Text>
          <Text textStyle='body-sm'>Emails from billing@northwind.io will now pass SPF and DKIM checks.</Text>
        </AlertContent>
      </Alert>
      <Alert variant='warning'>
        <AlertIcon><TriangleAlertIcon /></AlertIcon>
        <AlertContent>
          <Text>Storage almost full</Text>
          <Text textStyle='body-sm'>You have used 46.2 GB of 50 GB. Uploads stop when the limit is reached.</Text>
        </AlertContent>
      </Alert>
      <Alert variant='error' appearance='surface'>
        <AlertIcon><CircleAlertIcon /></AlertIcon>
        <AlertContent>
          <Text>Card declined</Text>
          <Text textStyle='body-sm'>The payment for invoice INV-2048 was declined by the bank. Update the card to keep your plan.</Text>
        </AlertContent>
      </Alert>
    </div>
  );
}
