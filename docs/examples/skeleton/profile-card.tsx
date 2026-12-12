import { Avatar, AvatarFallback, Button, Card, Heading, Skeleton, Text } from '@vega-ui/react';
import { useState, type CSSProperties } from 'react';

const round = { '--skeleton-radius': '50%' } as CSSProperties;

export default function ProfileCard() {
  const [loading, setLoading] = useState(true);

  return (
    <div style={{ display: 'grid', justifyItems: 'start', gap: 'var(--spacing-8)', width: '100%', maxWidth: 360 }}>
      <Button size='sm' variant='secondary' appearance='transparent' onClick={() => setLoading(!loading)}>
        {loading ? 'Show content' : 'Show placeholder'}
      </Button>
      <Card aria-busy={loading} style={{ width: '100%', gap: 'var(--spacing-8)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <Skeleton asChild loading={loading} style={round}>
            <Avatar size='lg'>
              <AvatarFallback>DW</AvatarFallback>
            </Avatar>
          </Skeleton>
          <div style={{ display: 'grid', gap: 'var(--spacing-1)' }}>
            <Heading as='h3' textStyle='title'>
              <Skeleton loading={loading}>Dana Whitfield</Skeleton>
            </Heading>
            <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
              <Skeleton loading={loading}>Product designer</Skeleton>
            </Text>
          </div>
        </div>
        <Text asChild textStyle='body'>
          <p style={{ margin: 0 }}>
            <Skeleton loading={loading}>
              Works on the design system and the onboarding flow. Usually answers within a day.
            </Skeleton>
          </p>
        </Text>
      </Card>
    </div>
  );
}
