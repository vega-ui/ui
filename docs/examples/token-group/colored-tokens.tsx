import { useState, type CSSProperties } from 'react';
import { Icon, Token, TokenGroup, TokenList, TokenRemove } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

const tint = (color: string) => ({
  '--token-color': `var(--color-${color}-accent-700)`,
  '--token-background-color': `oklch(from var(--color-${color}-500) l calc(c + 0.03) h / 0.10)`,
}) as CSSProperties;

const initial = [
  { name: 'Bug', color: 'red' },
  { name: 'Feature', color: 'green' },
  { name: 'Docs', color: 'blue' },
  { name: 'Blocked', color: 'amber' },
  { name: 'Design', color: 'purple' },
];

export default function ColoredTokens() {
  const [labels, setLabels] = useState(initial);

  return (
    <TokenGroup aria-label='Issue labels' size='sm' style={{ maxWidth: 360 }}>
      <TokenList>
        {labels.map((label) => (
          <Token key={label.name} value={label.name} style={tint(label.color)}>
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
