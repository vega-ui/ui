import type { Meta, StoryObj } from '@storybook/react-vite';
import { PaperclipIcon, XIcon } from '@vega-ui/icons';

import { FileField } from './FileField';
import { FileFieldClear, FileFieldInput, FileFieldTrigger, FileFieldValue } from './components';
import { Icon } from '../Icon';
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
    <FileField accept='.pdf' {...args} style={{ width: 320 }}>
      <TextField>
        <FileFieldTrigger variant='secondary' appearance='ghost'>
          <FileFieldInput name='resume' required />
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
