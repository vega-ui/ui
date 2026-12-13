import { useState } from 'react';
import { Icon, Token, TokenGroup, TokenList, TokenRemove } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

const initial = [
  { name: 'Bug', color: 'var(--color-red-500)' },
  { name: 'Feature', color: 'var(--color-green-500)' },
  { name: 'Docs', color: 'var(--color-blue-500)' },
  { name: 'Blocked', color: 'var(--color-amber-500)' },
];

export default function WithPrefix() {
  const [labels, setLabels] = useState(initial);

  return (
    <TokenGroup aria-label='Issue labels' size='sm'>
      <TokenList>
        {labels.map((label) => (
          <Token key={label.name} value={label.name}>
            <span aria-hidden style={{ width: 8, height: 8, borderRadius: '50%', background: label.color, flexShrink: 0 }} />
            {label.name}
            <TokenRemove aria-label={`Remove ${label.name}`} onClick={() => setLabels((current) => current.filter((item) => item.name !== label.name))}>
              <Icon><XIcon strokeWidth={2.5} /></Icon>
            </TokenRemove>
          </Token>
        ))}
      </TokenList>
    </TokenGroup>
  );
}
