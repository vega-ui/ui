import { useState } from 'react';
import { Icon, Token, TokenGroup, TokenList, TokenRemove } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

export default function MinimalComposition() {
  const [labels, setLabels] = useState(['Design', 'Research', 'Q3']);

  return (
    <TokenGroup aria-label='Labels' size='sm'>
      <TokenList>
        {labels.map((label) => (
          <Token key={label} value={label}>
            {label}
            <TokenRemove aria-label={`Remove ${label}`} onClick={() => setLabels((current) => current.filter((item) => item !== label))}>
              <Icon><XIcon strokeWidth={2.5} /></Icon>
            </TokenRemove>
          </Token>
        ))}
      </TokenList>
    </TokenGroup>
  );
}
