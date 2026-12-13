import { useState } from 'react';
import { Icon, Token, TokenGroup, TokenList, TokenRemove, type TokenProps } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

interface MyTokenProps extends TokenProps {
  removeLabel?: string
  onRemove?(): void
}

export function MyToken({ removeLabel, onRemove, children, ...props }: MyTokenProps) {
  return (
    <Token {...props}>
      {children}
      {removeLabel !== undefined && onRemove !== undefined && (
        <TokenRemove aria-label={removeLabel} onClick={onRemove}>
          <Icon><XIcon strokeWidth={2.5} /></Icon>
        </TokenRemove>
      )}
    </Token>
  );
}

export default function Recipe() {
  const [cities, setCities] = useState(['Lisbon', 'Osaka', 'Toronto']);

  return (
    <TokenGroup aria-label='Cities' size='sm'>
      <TokenList>
        {cities.map((city) => (
          <MyToken key={city} value={city} removeLabel={`Remove ${city}`} onRemove={() => setCities((current) => current.filter((item) => item !== city))}>
            {city}
          </MyToken>
        ))}
      </TokenList>
    </TokenGroup>
  );
}
