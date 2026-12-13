import { useId, useState } from 'react';
import { HelperText, Icon, Token, TokenGroup, TokenList, TokenRemove } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

const OWNER = 'you@example.com';

export default function RequiredToken() {
  const hintId = useId();
  const [recipients, setRecipients] = useState([OWNER, 'design@example.com', 'ops@example.com']);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 360 }}>
      <TokenGroup aria-label='Report recipients' aria-describedby={hintId} size='sm'>
        <TokenList>
          {recipients.map((recipient) => (
            <Token key={recipient} value={recipient} disabled={recipient === OWNER}>
              {recipient}
              <TokenRemove aria-label={`Remove ${recipient}`} onClick={() => setRecipients((current) => current.filter((item) => item !== recipient))}>
                <Icon><XIcon strokeWidth={2.5} /></Icon>
              </TokenRemove>
            </Token>
          ))}
        </TokenList>
      </TokenGroup>
      <HelperText id={hintId}>The report always goes to you, the owner of the project.</HelperText>
    </div>
  );
}
