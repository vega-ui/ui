import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { XIcon } from '@vega-ui/icons';
import { Icon } from '../Icon';
import { TokenGroup, TokenGroupProps } from './TokenGroup';
import { Token, TokenList, TokenRemove } from './components';
import { TokenSelection } from './types';

const frameworks = ['React', 'Vue', 'Svelte', 'Solid', 'Angular']

const RemovableTokens = ({ size, selection, disabled }: Pick<TokenGroupProps<TokenSelection>, 'size' | 'selection' | 'disabled'>) => {
  const [values, setValues] = useState(frameworks)

  return (
    <TokenGroup aria-label='Selected frameworks' size={size} selection={selection} disabled={disabled} style={{ maxWidth: 360 }}>
      <TokenList>
        {values.map((value) => (
          <Token key={value} value={value}>
            {value}
            <TokenRemove aria-label={`Remove ${value}`} onClick={() => setValues((current) => current.filter((item) => item !== value))}>
              <Icon><XIcon strokeWidth={2.5} /></Icon>
            </TokenRemove>
          </Token>
        ))}
      </TokenList>
    </TokenGroup>
  )
}

const meta = {
  title: 'Display/TokenGroup',
  component: TokenGroup,
  subcomponents: {
    TokenList,
    Token,
    TokenRemove,
  },
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    size: {
      control: 'radio',
      options: ['sm', 'md', 'lg'],
    },
    selection: {
      control: 'radio',
      options: ['none', 'single', 'multiple'],
    },
  },
  args: {
    size: 'md',
    selection: 'multiple',
  },
  render: ({ size, selection, disabled }) => <RemovableTokens size={size} selection={selection} disabled={disabled} />,
} satisfies Meta<typeof TokenGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

const sizes = ['sm', 'md', 'lg'] as const;

export const Playground: Story = {};

export const Matrix: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 24 }}>
      {sizes.map((size) => (
        <TokenGroup key={size} aria-label={`Tokens, ${size}`} size={size} selection='multiple' defaultValue={['selected']}>
          <TokenList>
            <Token value='plain'>Read only</Token>
            <Token value='removable'>
              Removable
              <TokenRemove aria-label='Remove Removable'><Icon><XIcon strokeWidth={2.5} /></Icon></TokenRemove>
            </Token>
            <Token value='selected'>
              Selected
              <TokenRemove aria-label='Remove Selected'><Icon><XIcon strokeWidth={2.5} /></Icon></TokenRemove>
            </Token>
            <Token value='disabled' disabled>
              Disabled
              <TokenRemove aria-label='Remove Disabled'><Icon><XIcon strokeWidth={2.5} /></Icon></TokenRemove>
            </Token>
          </TokenList>
        </TokenGroup>
      ))}
    </div>
  ),
};
