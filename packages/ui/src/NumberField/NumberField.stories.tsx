import { Icon } from '../Icon';
import { MinusIcon, PlusIcon } from '@vega-ui/icons';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { NumberField, NumberFieldProps } from './NumberField';
import { NumberFieldDecrementButton, NumberFieldIncrementButton, NumberFieldInput } from './components';

const meta = {
  title: 'Form/Fields/NumberField',
  component: NumberField,
  subcomponents: {
    NumberFieldInput,
    NumberFieldDecrementButton,
    NumberFieldIncrementButton,
  },
  parameters: {
    layout: 'centered',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/bcj4NcXIOZNwLIAzNFRnkt/vega-ui--Community-?node-id=0-4515&t=2RYEGgF9z3n5SpP5-4',
    },
  },
  tags: ['autodocs'],
  argTypes: {
    min: { control: 'number' },
    max: { control: 'number' },
    step: { control: 'number' },
    minimumFractionDigits: { control: 'number' },
    maximumFractionDigits: { control: 'number' },
    decimalSeparator: { control: 'text' },
    groupSeparator: { control: 'text' },
    size: { control: 'radio', options: ['sm', 'md', 'lg'] },
    disabled: { control: 'boolean' },
  },
  args: {},
  render: (args) => (
    <NumberField {...args}>
      <NumberFieldDecrementButton square aria-label='Decrease'><Icon><MinusIcon /></Icon></NumberFieldDecrementButton>
      <NumberFieldInput aria-label='Quantity' placeholder='0' />
      <NumberFieldIncrementButton square aria-label='Increase'><Icon><PlusIcon /></Icon></NumberFieldIncrementButton>
    </NumberField>
  ),
} satisfies Meta<typeof NumberField>;

export default meta;
type Story = StoryObj<typeof meta>;

const sizes: NumberFieldProps['size'][] = ['sm', 'md', 'lg'];
const states = [
  { label: 'default', disabled: false, invalid: false },
  { label: 'disabled', disabled: true, invalid: false },
  { label: 'invalid', disabled: false, invalid: true },
];

export const Playground: Story = {};

export const Matrix: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${states.length}, auto)`, gap: 12, alignItems: 'center' }}>
      {sizes.map((size) => states.map((state) => (
        <NumberField key={`${size}-${state.label}`} size={size} disabled={state.disabled}>
          <NumberFieldDecrementButton square aria-label='Decrease'><Icon><MinusIcon /></Icon></NumberFieldDecrementButton>
          <NumberFieldInput aria-label='Quantity' aria-invalid={state.invalid} placeholder={`${size} / ${state.label}`} />
          <NumberFieldIncrementButton square aria-label='Increase'><Icon><PlusIcon /></Icon></NumberFieldIncrementButton>
        </NumberField>
      )))}
    </div>
  ),
};
