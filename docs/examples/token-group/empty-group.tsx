import { useId, useState } from 'react';
import { Button, HelperText, Icon, Token, TokenGroup, TokenList, TokenRemove } from '@vega-ui/react';
import { XIcon } from '@vega-ui/icons';

const allFilters = ['Open', 'Assigned to me', 'This week'];

export default function EmptyGroup() {
  const hintId = useId();
  const [filters, setFilters] = useState(allFilters);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 360 }}>
      <TokenGroup aria-label='Active filters' aria-describedby={hintId} size='sm'>
        <TokenList>
          {filters.map((filter) => (
            <Token key={filter} value={filter}>
              {filter}
              <TokenRemove aria-label={`Remove ${filter}`} onClick={() => setFilters((current) => current.filter((item) => item !== filter))}>
                <Icon><XIcon strokeWidth={2.5} /></Icon>
              </TokenRemove>
            </Token>
          ))}
        </TokenList>
      </TokenGroup>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-4)' }}>
        <HelperText id={hintId}>{filters.length === 0 ? 'No filters: showing all 48 tasks.' : `Showing tasks that match ${filters.length} filters.`}</HelperText>
        {filters.length === 0 && <Button size='xs' variant='secondary' appearance='transparent' onClick={() => setFilters(allFilters)}>Restore filters</Button>}
      </div>
    </div>
  );
}
