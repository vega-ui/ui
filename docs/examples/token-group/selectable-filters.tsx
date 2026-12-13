import { useState } from 'react';
import { Text, Token, TokenGroup, TokenList } from '@vega-ui/react';

const projects = [
  { name: 'Website refresh', labels: ['Design', 'Web'] },
  { name: 'Onboarding study', labels: ['Research'] },
  { name: 'Billing API', labels: ['Backend', 'Web'] },
  { name: 'Icon set', labels: ['Design'] },
];

const labels = ['Design', 'Research', 'Backend', 'Web'];

export default function SelectableFilters() {
  const [chosen, setChosen] = useState<string[]>(['Design']);
  const shown = chosen.length === 0 ? projects : projects.filter((project) => project.labels.some((label) => chosen.includes(label)));

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 360 }}>
      <TokenGroup aria-label='Filter by label' size='sm' selection='multiple' value={chosen} onChangeValue={setChosen}>
        <TokenList>
          {labels.map((label) => <Token key={label} value={label}>{label}</Token>)}
        </TokenList>
      </TokenGroup>
      <ul style={{ display: 'grid', gap: 'var(--spacing-2)', margin: 0, padding: 0, listStyle: 'none' }}>
        {shown.map((project) => (
          <li key={project.name}>
            <Text textStyle='body-sm'>{project.name}</Text>
          </li>
        ))}
      </ul>
    </div>
  );
}
