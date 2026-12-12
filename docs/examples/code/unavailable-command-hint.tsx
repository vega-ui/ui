import { Button, Code, Text } from '@vega-ui/react';

export default function UnavailableCommandHint() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', justifyItems: 'start', width: '100%' }}>
      <Button disabled aria-describedby='deploy-blocked-reason'>Deploy to production</Button>
      <Text
        id='deploy-blocked-reason' textStyle='body-sm'
        style={{ color: 'var(--label-secondary)' }}
      >
        Deploys are blocked until the <Code textStyle='body-sm'>main</Code> branch passes <Code textStyle='body-sm'>pnpm test</Code>.
      </Text>
    </div>
  );
}
