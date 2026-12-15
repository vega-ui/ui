import { FormEvent, useState } from 'react';
import { Button, Icon, Text, Token, TokenGroup, TokenList, TokenRemove } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

export default function FormSubmission() {
  const [tags, setTags] = useState(['onboarding', 'mobile', 'q3']);
  const [sent, setSent] = useState('');

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(new FormData(event.currentTarget).getAll('tag').join(', '));
  };

  return (
    <form onSubmit={onSubmit} style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 360 }}>
      <TokenGroup aria-label='Tags' size='sm'>
        <TokenList>
          {tags.map((tag) => (
            <Token key={tag} value={tag}>
              {tag}
              <TokenRemove aria-label={`Remove ${tag}`} onClick={() => setTags((current) => current.filter((item) => item !== tag))}>
                <Icon><XIcon strokeWidth={2.5} /></Icon>
              </TokenRemove>
            </Token>
          ))}
        </TokenList>
      </TokenGroup>
      {tags.map((tag) => <input key={tag} type='hidden' name='tag' value={tag} />)}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
        <Button type='submit' size='sm'>Save tags</Button>
        <Text role='status' textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>{sent === '' ? '' : `Sent: ${sent}`}</Text>
      </div>
    </form>
  );
}
