import { Code, Heading, Text } from '@vega-ui/react';

export default function InlineCodeToken() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
      <Text textStyle='body-sm'>
        Default size inside small text: <Code>workspace_slug</Code>
      </Text>
      <Text textStyle='body-sm'>
        Matched to the text: <Code textStyle='body-sm'>workspace_slug</Code>
      </Text>
      <Heading as='h3' textStyle='heading-sm'>
        The <Code textStyle='heading-sm'>useListbox</Code> hook
      </Heading>
    </div>
  );
}
