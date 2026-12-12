import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Skeleton } from './Skeleton';
import { Avatar, AvatarFallback } from '../Avatar';
import { Button } from '../Button';
import { Heading } from '../Heading';
import { Text } from '../Text';
import { TextField, TextFieldInput } from '../TextField';

const meta = {
  title: 'Feedback/Skeleton',
  component: Skeleton,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  args: {
    loading: true,
    style: { width: 160, height: 16 },
  },
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const Profile = ({ loading }: { loading: boolean }) => (
  <div style={{ display: 'grid', gap: 16, width: 320 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <Skeleton asChild loading={loading} style={{ '--skeleton-radius': '50%' } as never}>
        <Avatar size='md'>
          <AvatarFallback>DW</AvatarFallback>
        </Avatar>
      </Skeleton>
      <div style={{ display: 'grid' }}>
        <Heading as='h3' textStyle='title-sm'>
          <Skeleton loading={loading}>Dana Whitfield</Skeleton>
        </Heading>
        <Text textStyle='body-sm'>
          <Skeleton loading={loading}>Product designer</Skeleton>
        </Text>
      </div>
    </div>
    <Text textStyle='body'>
      <Skeleton loading={loading}>
        Works on the design system and the onboarding flow. Usually answers within a day.
      </Skeleton>
    </Text>
    <Skeleton asChild loading={loading}>
      <TextField>
        <TextFieldInput aria-label='Display name' defaultValue='Dana' />
      </TextField>
    </Skeleton>
    <div style={{ display: 'flex', gap: 8 }}>
      <Skeleton asChild loading={loading}>
        <Button size='sm'>Save</Button>
      </Skeleton>
      <Skeleton asChild loading={loading}>
        <Button size='sm' variant='secondary' appearance='transparent'>Cancel</Button>
      </Skeleton>
    </div>
  </div>
);

export const WrappedContent: Story = {
  render: () => {
    const [loading, setLoading] = useState(true);

    return (
      <div style={{ display: 'grid', gap: 24 }}>
        <div>
          <Button size='sm' variant='secondary' appearance='transparent' onClick={() => setLoading(!loading)}>
            {loading ? 'Show content' : 'Show skeleton'}
          </Button>
        </div>
        <div aria-busy={loading}>
          <Profile loading={loading} />
        </div>
      </div>
    );
  },
};

export const Shapes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12, width: 320 }}>
      <Skeleton style={{ width: 48, height: 48, '--skeleton-radius': '50%' } as never} />
      <Skeleton style={{ width: '60%', height: 20 }} />
      <Skeleton style={{ width: '100%', height: 12 }} />
      <Skeleton style={{ width: '100%', height: 12 }} />
      <Skeleton style={{ width: '100%', height: 120, '--skeleton-radius': 'var(--radius-3)' } as never} />
    </div>
  ),
};
