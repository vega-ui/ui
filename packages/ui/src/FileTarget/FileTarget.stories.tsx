import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { UploadIcon } from '@vega-ui/icons';

import { FileTarget, FileTargetProps } from './FileTarget';
import { FileField, FileFieldInput, FileFieldTrigger } from '../FileField';
import { Icon } from '../Icon';
import { Text } from '../Text';

const meta: Meta<FileTargetProps> = {
  title: 'Form/Fields/FileTarget',
  component: FileTarget,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  argTypes: {
    accept: { control: 'text' },
    multiple: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: { accept: 'image/*', multiple: true },
};

export default meta;
type Story = StoryObj<typeof meta>;

const targetStyle = `
  .story-file-target {
    display: grid;
    justify-items: center;
    gap: var(--spacing-6);
    width: 360px;
    box-sizing: border-box;
    padding: var(--spacing-16);
    border: 1px dashed var(--border-color);
    border-radius: var(--radius-5);
  }
  .story-file-target[data-dragging] {
    border-style: solid;
    border-color: var(--color-primary-500);
    background-color: color-mix(in oklch, var(--color-primary-500) 8%, transparent);
  }
  .story-file-target[data-rejecting] {
    border-color: var(--color-error);
    background-color: color-mix(in oklch, var(--color-error) 8%, transparent);
  }
  .story-file-target[data-disabled] {
    opacity: var(--disabled-opacity);
  }
  .story-file-target[data-disabled] * {
    --disabled-opacity: 1;
  }
`

export const Playground: Story = {
  render: (args) => {
    const [accepted, setAccepted] = useState<readonly File[]>([])
    const [rejected, setRejected] = useState<readonly File[]>([])

    return (
      <>
        <style>{targetStyle}</style>
        <FileTarget {...args} className='story-file-target' onAcceptFiles={setAccepted} onRejectFiles={setRejected}>
          <Icon size='lg'><UploadIcon /></Icon>
          <Text textStyle='body-sm'>Drop or paste files here</Text>
          <FileField accept={args.accept} multiple={args.multiple} onChangeFiles={setAccepted} disabled={args.disabled}>
            <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
              <FileFieldInput />
              Browse
            </FileFieldTrigger>
          </FileField>
          {accepted.length > 0 && <Text textStyle='body-sm'>Accepted: {accepted.map((file) => file.name).join(', ')}</Text>}
          {rejected.length > 0 && <Text textStyle='body-sm' style={{ color: 'var(--color-error)' }}>Rejected: {rejected.map((file) => file.name).join(', ')}</Text>}
        </FileTarget>
      </>
    )
  },
};
