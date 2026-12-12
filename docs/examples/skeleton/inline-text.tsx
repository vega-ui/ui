import { Skeleton, Text } from '@vega-ui/react';

export default function InlineText() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 360 }}>
      <Text asChild textStyle='body'>
        <p style={{ margin: 0 }}>
          <Skeleton>
            The release adds offline drafts, faster search across projects and a new export to spreadsheets.
          </Skeleton>
        </p>
      </Text>
      <Text asChild textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
        <p style={{ margin: 0 }}>
          Last edited by <Skeleton>Dana Whitfield</Skeleton> on <Skeleton>March 12</Skeleton>
        </p>
      </Text>
    </div>
  );
}
