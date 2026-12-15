import { KeyboardEvent, useId, useState } from 'react';
import { HelperText, Icon, Label, TextField, TextFieldInput, Token, TokenGroup, TokenList, TokenRemove } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export default function EmailEntry() {
  const id = useId();
  const messageId = `${id}-message`;
  const [emails, setEmails] = useState(['dana@northwind.io']);
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter' && event.key !== ',') return;

    event.preventDefault();
    const email = text.trim();
    if (email === '') return;
    if (!isEmail(email)) return setError(`“${email}” is not a full address, like dana@northwind.io.`);
    if (emails.includes(email)) return setError(`${email} is already invited.`);

    setEmails((current) => [...current, email]);
    setText('');
    setError('');
  };

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 360 }}>
      <Label htmlFor={id}>Invite by email</Label>
      <TextField>
        <TextFieldInput
          id={id}
          placeholder='Type an address and press Enter'
          aria-describedby={messageId}
          aria-invalid={error !== '' || undefined}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setError('');
          }}
          onKeyDown={onKeyDown}
        />
      </TextField>
      <HelperText id={messageId} invalid={error !== ''}>{error === '' ? 'Separate addresses with Enter or a comma.' : error}</HelperText>
      <TokenGroup aria-label='Invited people' size='sm'>
        <TokenList>
          {emails.map((email) => (
            <Token key={email} value={email}>
              {email}
              <TokenRemove aria-label={`Remove ${email}`} onClick={() => setEmails((current) => current.filter((item) => item !== email))}>
                <Icon><XIcon strokeWidth={2.5} /></Icon>
              </TokenRemove>
            </Token>
          ))}
        </TokenList>
      </TokenGroup>
    </div>
  );
}
