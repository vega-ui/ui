import { useEffect, useState } from 'react';
import { Button, Icon, Token, TokenGroup, TokenList, TokenRemove } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

export default function DisabledGroup() {
  const [topics, setTopics] = useState(['Releases', 'Security', 'Billing']);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!saving) return;

    const timer = setTimeout(() => setSaving(false), 1500);
    return () => clearTimeout(timer);
  }, [saving]);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 360 }}>
      <TokenGroup aria-label='Subscribed topics' size='sm' disabled={saving} aria-busy={saving || undefined}>
        <TokenList>
          {topics.map((topic) => (
            <Token key={topic} value={topic}>
              {topic}
              <TokenRemove aria-label={`Remove ${topic}`} onClick={() => setTopics((current) => current.filter((item) => item !== topic))}>
                <Icon><XIcon strokeWidth={2.5} /></Icon>
              </TokenRemove>
            </Token>
          ))}
        </TokenList>
      </TokenGroup>
      <Button size='sm' style={{ justifySelf: 'start' }} disabled={saving} onClick={() => setSaving(true)}>
        {saving ? 'Saving…' : 'Save subscriptions'}
      </Button>
    </div>
  );
}
