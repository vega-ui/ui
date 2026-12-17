import type { ReactNode } from 'react';
import { Text } from '@vega-ui/react';

export type Tone = 'positive' | 'active' | 'warning' | 'critical' | 'neutral';

export function Status({ tone, children }: { tone: Tone, children: ReactNode }) {
  return (
    <span className='dataConsoleStatus' data-tone={tone}>
      <span className='dataConsoleDot' aria-hidden='true' />
      <Text textStyle='body-sm' className='dataConsoleTruncate'>{children}</Text>
    </span>
  );
}
