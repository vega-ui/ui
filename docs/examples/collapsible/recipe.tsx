import {
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Text,
  type CollapsibleProps,
} from '@vega-ui/react';
import type { ReactNode } from 'react';

interface MyCollapsibleProps extends CollapsibleProps {
  summary: ReactNode
}

export function MyCollapsible({ summary, children, ...props }: MyCollapsibleProps) {
  return (
    <div style={{ display: 'grid' }}>
      <Collapsible {...props}>
        <CollapsibleTrigger asChild>
          <Button size='sm' variant='secondary' appearance='ghost' style={{ justifySelf: 'start' }}>{summary}</Button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div style={{ paddingBlockStart: 'var(--spacing-6)' }}>{children}</div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

const lines = [
  { label: 'Team plan · 8 seats × $12', amount: '$96.00' },
  { label: 'Extra storage · 200 GB', amount: '$20.00' },
  { label: 'Annual discount −10%', amount: '−$11.60' },
  { label: 'VAT 19%', amount: '$19.84' },
];

export default function Recipe() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 360 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 'var(--spacing-8)' }}>
        <Text textStyle='label-lg'>Total due today</Text>
        <Text textStyle='label-lg' style={{ fontVariantNumeric: 'tabular-nums' }}>$124.24</Text>
      </div>
      <MyCollapsible summary='Price breakdown'>
        <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: '1fr auto', gap: 'var(--spacing-4) var(--spacing-8)' }}>
          {lines.map((line) => (
            <div key={line.label} style={{ display: 'contents' }}>
              <dt><Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>{line.label}</Text></dt>
              <dd style={{ margin: 0, textAlign: 'end' }}><Text textStyle='body-sm' style={{ fontVariantNumeric: 'tabular-nums' }}>{line.amount}</Text></dd>
            </div>
          ))}
        </dl>
      </MyCollapsible>
    </div>
  );
}
