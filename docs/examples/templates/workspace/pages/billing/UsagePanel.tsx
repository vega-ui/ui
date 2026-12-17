import { useId, type CSSProperties } from 'react';
import {
  Meter,
  MeterStack,
  MeterStackSegment,
  MeterTrack,
  Skeleton,
  Text,
} from '@vega-ui/react';
import type { Billing } from '../../data';
import { formatNumber, formatStorage } from '../../lib/format';
import { Panel } from '../../parts/common';

const segmentColors: Record<string, string> = {
  documents: 'var(--color-blue-500)',
  media: 'var(--color-purple-500)',
  backups: 'var(--color-green-500)',
  other: 'var(--color-gray-500)',
};

export function UsagePanel({ billing, loading }: { billing: Billing, loading: boolean }) {
  const apiId = useId();
  const storageId = useId();
  const stored = billing.storage.reduce((sum, item) => sum + item.gigabytes, 0);
  const apiText = `${formatNumber(billing.apiCalls)} of ${formatNumber(billing.apiLimit)} calls`;
  const storageText = `${formatStorage(stored)} of ${formatStorage(billing.storageLimit)}`;

  return (
    <Panel title='Usage this month' description='Resets on the first day of every month.' busy={loading}>
      <div className='workspaceUsageGrid'>
        <div className='workspaceStack workspaceMeterBlock'>
          <div className='workspaceSplit workspaceSplitWrap'>
            <Text id={apiId} textStyle='label'>API calls</Text>
            <Text textStyle='body-sm' className='workspaceMuted workspaceNumeric'>
              <Skeleton loading={loading}>{apiText}</Skeleton>
            </Text>
          </div>
          <Meter
            size='sm'
            value={billing.apiCalls}
            max={billing.apiLimit}
            low={billing.apiLimit * 0.75}
            high={billing.apiLimit * 0.9}
            optimum={0}
            aria-labelledby={apiId}
            aria-valuetext={apiText}
          >
            <MeterTrack />
          </Meter>
          <Text textStyle='caption' className='workspaceMuted'>
            {billing.apiCalls >= billing.apiLimit * 0.9 ? 'Almost at the limit. Extra calls are billed at $1 per 10,000.' : 'Calls over the limit are billed at $1 per 10,000.'}
          </Text>
        </div>
        <div className='workspaceStack workspaceMeterBlock'>
          <div className='workspaceSplit workspaceSplitWrap'>
            <Text id={storageId} textStyle='label'>Storage</Text>
            <Text textStyle='body-sm' className='workspaceMuted workspaceNumeric'>
              <Skeleton loading={loading}>{storageText}</Skeleton>
            </Text>
          </div>
          <MeterStack size='sm' max={billing.storageLimit} aria-labelledby={storageId} aria-valuetext={storageText}>
            {billing.storage.map((item) => (
              <MeterStackSegment
                key={item.id}
                value={item.gigabytes}
                aria-label={item.label}
                aria-valuetext={formatStorage(item.gigabytes)}
                style={{ '--meter-stack-segment-color': segmentColors[item.id] } as CSSProperties}
              />
            ))}
          </MeterStack>
          <ul className='workspaceKey' aria-label='Storage by type'>
            {billing.storage.map((item) => (
              <li key={item.id} className='workspaceKeyItem'>
                <span className='workspaceKeyDot' aria-hidden='true' style={{ background: segmentColors[item.id] }} />
                <Text textStyle='caption' className='workspaceTruncate'>{item.label}</Text>
                <Text textStyle='caption' className='workspaceMuted workspaceNumeric workspaceNoWrap'>{formatStorage(item.gigabytes)}</Text>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Panel>
  );
}
