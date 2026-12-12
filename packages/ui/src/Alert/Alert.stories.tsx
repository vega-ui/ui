import type { ReactElement } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Alert } from './Alert';
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon } from '@vega-ui/icons';
import { AlertContent, AlertIcon } from './components';
import { Text } from '../Text';
import { AlertAppearance, AlertVariant } from './types';

const variants: AlertVariant[] = ['info', 'error', 'success', 'warning'];
const appearances: AlertAppearance[] = ['fill', 'surface'];
const rows = variants.flatMap((variant) => appearances.map((appearance) => ({ variant, appearance })));
const glyphs: Record<AlertVariant, ReactElement> = { info: <InfoIcon />, error: <CircleAlertIcon />, success: <CircleCheckIcon />, warning: <TriangleAlertIcon /> };

const meta = {
  title: 'Feedback/Alert',
  component: Alert,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/bcj4NcXIOZNwLIAzNFRnkt/vega-ui--Community-?node-id=0-548&t=2RYEGgF9z3n5SpP5-4',
    },
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'radio',
      options: ['info', 'error', 'success', 'warning'],
    },
    appearance: {
      control: 'radio',
      options: ['fill', 'surface'],
    },
  },
  args: {
    children: (
      <AlertContent>
        <Text>I'm a title</Text>
        <Text textStyle='body-sm'>I'm a content!</Text>
      </AlertContent>
    ),
  },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: ({ children, ...args }) => (
    <Alert {...args}>
      <AlertIcon>{glyphs[args.variant ?? 'info']}</AlertIcon>
      {children}
    </Alert>
  ),
};

export const Matrix: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
      {rows.flatMap((row) => (
        [
          <Alert key={`${row.variant}-${row.appearance}-full`} {...row}>
            <AlertIcon>{glyphs[row.variant]}</AlertIcon>
            <AlertContent>
              <Text>{`${row.variant} / ${row.appearance}`}</Text>
              <Text textStyle='body-sm'>I'm a content!</Text>
            </AlertContent>
          </Alert>,
          <Alert key={`${row.variant}-${row.appearance}-title`} {...row}>
            <AlertIcon>{glyphs[row.variant]}</AlertIcon>
            <AlertContent>
              <Text>{`${row.variant} / ${row.appearance} / title only`}</Text>
            </AlertContent>
          </Alert>,
          <Alert key={`${row.variant}-${row.appearance}-no-icon`} {...row}>
            <AlertContent>
              <Text>{`${row.variant} / ${row.appearance} / no icon`}</Text>
              <Text textStyle='body-sm'>I'm a content!</Text>
            </AlertContent>
          </Alert>,
        ]
      ))}
    </div>
  ),
};
