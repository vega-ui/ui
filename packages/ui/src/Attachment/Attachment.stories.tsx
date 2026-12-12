import type { Meta, StoryObj } from '@storybook/react-vite';
import { CSSProperties } from 'react';
import { FileTextIcon, RotateCwIcon, XIcon } from '@vega-ui/icons';

import { Attachment, AttachmentProps } from './Attachment';
import { AttachmentImage, AttachmentThumbnail } from './components';
import { Button } from '../Button';
import { Icon } from '../Icon';
import { Progress, ProgressTrack } from '../Progress';
import { Text } from '../Text';

const smallButton = { '--button-height': '24px', '--button-br-ratio': 0.5 } as CSSProperties;

const meta: Meta<AttachmentProps> = {
  title: 'Display/Attachment',
  component: Attachment,
  subcomponents: { AttachmentThumbnail, AttachmentImage },
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof meta>;

const cover = 'https://images.unsplash.com/photo-1635776062360-af423602aff3?w=88&h=88&fit=crop&auto=format'

const report = new File(['report'.repeat(4000)], 'quarterly-report.pdf', { type: 'application/pdf' })

export const Playground: Story = {
  render: (args) => (
    <Attachment {...args} style={{ width: 320 }}>
      <AttachmentThumbnail><AttachmentImage file={report} alt='' /><Icon><FileTextIcon /></Icon></AttachmentThumbnail>
      <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
        <Text textStyle='body-sm'>{report.name}</Text>
        <Text textStyle='caption' style={{ color: 'var(--label-secondary)' }}>24 kB</Text>
      </div>
      <Button size='sm' square variant='secondary' appearance='ghost' style={smallButton} aria-label='Remove'><Icon size='xs' strokeWidth={2.5}><XIcon /></Icon></Button>
    </Attachment>
  ),
};

export const Matrix: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: 320 }}>
      <Attachment>
        <AttachmentThumbnail><AttachmentImage src={cover} alt='' /><Icon><FileTextIcon /></Icon></AttachmentThumbnail>
        <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
          <Text textStyle='body-sm'>abstract-gradient.jpg</Text>
          <Text textStyle='caption' style={{ color: 'var(--label-secondary)' }}>1.2 MB</Text>
        </div>
      </Attachment>
      <Attachment aria-busy>
        <AttachmentThumbnail><Icon><FileTextIcon /></Icon></AttachmentThumbnail>
        <div style={{ display: 'grid', flex: 1, minWidth: 0, gap: 'var(--spacing-2)' }}>
          <Text textStyle='body-sm'>contract.pdf</Text>
          <Progress value={40} aria-label='Uploading contract.pdf'><ProgressTrack /></Progress>
        </div>
      </Attachment>
      <Attachment aria-invalid>
        <AttachmentThumbnail><Icon><FileTextIcon /></Icon></AttachmentThumbnail>
        <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
          <Text textStyle='body-sm'>notes.txt</Text>
          <Text textStyle='caption' style={{ color: 'var(--color-error)' }}>Upload failed</Text>
        </div>
        <Button size='sm' square variant='secondary' appearance='ghost' style={smallButton} aria-label='Retry'><Icon size='xs' strokeWidth={2.5}><RotateCwIcon /></Icon></Button>
      </Attachment>
    </div>
  ),
};
