import { useState } from 'react';
import { Icon, Text, Token, TokenGroup, TokenList, TokenRemove } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

export default function SingleSelection() {
  const [languages, setLanguages] = useState(['English', 'Spanish', 'Japanese']);
  const [primary, setPrimary] = useState<string | null>('English');

  const remove = (language: string) => {
    const rest = languages.filter((item) => item !== language);
    setLanguages(rest);
    if (primary === language) setPrimary(rest[0] ?? null);
  };

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', width: '100%', maxWidth: 360 }}>
      <TokenGroup aria-label='Spoken languages' size='sm' selection='single' value={primary} onChangeValue={setPrimary}>
        <TokenList>
          {languages.map((language) => (
            <Token key={language} value={language}>
              {language}
              <TokenRemove aria-label={`Remove ${language}`} onClick={() => remove(language)}>
                <Icon><XIcon strokeWidth={2.5} /></Icon>
              </TokenRemove>
            </Token>
          ))}
        </TokenList>
      </TokenGroup>
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
        {primary === null ? 'Add a language to choose the primary one.' : `${primary} is shown first on your profile.`}
      </Text>
    </div>
  );
}
