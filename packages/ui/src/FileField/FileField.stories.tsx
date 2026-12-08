import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { PaperclipIcon, UploadIcon, XIcon } from '@vega-ui/icons';

import { FileField } from './FileField';
import { FileFieldClear, FileFieldInput, FileFieldTrigger, FileFieldValue } from './components';
import { FileTarget } from '../FileTarget';
import { Icon } from '../Icon';
import { Text } from '../Text';
import { TextField } from '../TextField';

const sizes = ['xs', 'sm', 'md', 'lg', 'xl']

const meta = {
  title: 'Form/Fields/FileField',
  component: FileField,
  subcomponents: {
    FileFieldClear,
    FileFieldInput,
    FileFieldTrigger,
    FileFieldValue,
  },
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    disabled: { control: 'boolean' },
  },
  args: {},
  render: (args) => (
    <FileField {...args} style={{ width: 320 }}>
      <TextField>
        <FileFieldTrigger variant='secondary' appearance='ghost'>
          <FileFieldInput name='resume' accept='.pdf' required />
          Choose file
        </FileFieldTrigger>
        <FileFieldValue placeholder='No file chosen' />
        <FileFieldClear square aria-label='Clear'><Icon size='xs'><XIcon /></Icon></FileFieldClear>
      </TextField>
    </FileField>
  ),
} satisfies Meta<typeof FileField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithFileTarget: Story = {
  render: (args) => {
    const [rejected, setRejected] = useState<readonly File[]>([])

    return (
      <FileField {...args} onChangeFiles={() => setRejected([])} style={{ display: 'grid', gap: 'var(--spacing-6)', width: 360 }}>
        <FileTarget
          onRejectFiles={setRejected}
          style={{ display: 'grid', justifyItems: 'center', gap: 'var(--spacing-6)', padding: 'var(--spacing-16)', border: '2px dashed var(--border-color)', borderRadius: 'var(--radius-5)' }}
        >
          <Icon size='lg'><UploadIcon /></Icon>
          <Text size={2}>Drop or paste images here, or</Text>
          <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
            <FileFieldInput name='photos' accept='image/*' multiple />
            Browse
          </FileFieldTrigger>
          <FileFieldValue placeholder='PNG, JPG or GIF' style={{ textAlign: 'center' }} />
        </FileTarget>
        {rejected.length > 0 && <Text size={2} style={{ color: 'var(--color-error)' }}>Not an image: {rejected.map((file) => file.name).join(', ')}</Text>}
      </FileField>
    )
  },
};

const states = [
  { state: 'default', disabled: false },
  { state: 'disabled', disabled: true },
]

export const Matrix: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-12)' }}>
      {states.map(({ state, disabled }) => (
        <div key={state} style={{ display: 'grid', gridTemplateColumns: `repeat(${sizes.length}, auto)`, gap: 'var(--spacing-12)', alignItems: 'center' }}>
          {sizes.map((size) => (
            <FileField key={size} disabled={disabled}>
              <FileFieldTrigger size={size} variant='secondary' appearance='ghost'>
                <FileFieldInput />
                Choose file
              </FileFieldTrigger>
            </FileField>
          ))}
          {sizes.map((size) => (
            <FileField key={size} disabled={disabled}>
              <FileFieldTrigger size={size} square variant='secondary' appearance='ghost'>
                <FileFieldInput aria-label='Choose file' />
                <Icon><PaperclipIcon /></Icon>
              </FileFieldTrigger>
            </FileField>
          ))}
          {sizes.map((size) => (
            <FileField key={size} disabled={disabled} style={{ width: 240 }}>
              <TextField size={size}>
                <FileFieldTrigger variant='secondary' appearance='ghost'>
                  <FileFieldInput />
                  Choose
                </FileFieldTrigger>
                <FileFieldValue placeholder='No file chosen' />
              </TextField>
            </FileField>
          ))}
        </div>
      ))}
    </div>
  ),
};
