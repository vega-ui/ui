import { Heading, Text } from '@vega-ui/react';

export default function BodyCopy() {
  return (
    <article style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: '60ch' }}>
      <header style={{ display: 'grid', gap: 'var(--spacing-2)', marginBlockEnd: 'var(--spacing-2)' }}>
        <Heading as='h3' textStyle='heading-sm'>Scheduled maintenance on March 18</Heading>
        <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
          Posted by the Platform team
        </Text>
      </header>
      <Text asChild textStyle='body'>
        <p>
          We are upgrading the primary database cluster. The dashboard stays available, but exports and
          webhooks are paused for <Text style={{ fontWeight: 500 }}>up to 30 minutes</Text> starting at 02:00 UTC.
        </p>
      </Text>
      <Text asChild textStyle='body'>
        <p>Queued webhooks are delivered automatically once the upgrade finishes. No action is needed.</p>
      </Text>
    </article>
  );
}
