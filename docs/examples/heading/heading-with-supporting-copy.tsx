import { Heading, Text } from '@vega-ui/react';

export default function HeadingWithSupportingCopy() {
  return (
    <hgroup style={{ display: 'grid', gap: 'var(--spacing-2)', width: '100%', margin: 0 }}>
      <Heading as='h2'>Billing contacts</Heading>
      <Text asChild textStyle='body' style={{ color: 'var(--label-secondary)' }}>
        <p>Invoices and payment reminders are sent to these people.</p>
      </Text>
    </hgroup>
  );
}
