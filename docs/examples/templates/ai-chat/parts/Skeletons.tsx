import { Skeleton, Text } from '@vega-ui/react';

const historyRows = [
  { label: 'Today', rows: ['Usage meter component', 'Q3 roadmap summary', 'Regex for order numbers'] },
  { label: 'Previous 7 days', rows: ['Launch plan for the app', 'Explain anchor positioning', 'Weekly sync agenda', 'SQL for churned accounts', 'Rewrite onboarding'] },
  { label: 'Older', rows: ['Color tokens in oklch', 'Interview questions', 'Rename variables'] },
];

export function HistorySkeleton() {
  return (
    <div className='aiChatHistory' aria-busy='true' aria-label='Loading chats'>
      {historyRows.map((group) => (
        <div key={group.label} className='aiChatHistoryGroup'>
          <Text textStyle='caption' className='aiChatGroupLabel'><Skeleton>{group.label}</Skeleton></Text>
          {group.rows.map((row) => (
            <div key={row} className='aiChatSkeletonRow'>
              <Text textStyle='body-sm'><Skeleton>{row}</Skeleton></Text>
              <Text textStyle='body-sm'><Skeleton>{`${row} and the reply`}</Skeleton></Text>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function ThreadSkeleton() {
  return (
    <div className='aiChatThread' aria-busy='true' aria-label='Loading conversation'>
      <div className='aiChatUser'>
        <Text textStyle='body' className='aiChatBubble aiChatSkeletonBubble'>
          <Skeleton>Build a React component that shows API usage against a monthly limit.</Skeleton>
        </Text>
      </div>
      <div className='aiChatAssistant'>
        <Text textStyle='body-sm'><Skeleton>Thought for 12 seconds</Skeleton></Text>
        <div className='aiChatBlocks'>
          <Text textStyle='body'><Skeleton>Here is a usage meter built only from library parts. It takes the used and limit values and formats both.</Skeleton></Text>
          <Text textStyle='body'><Skeleton>It switches to a warning state once usage passes a share of the limit.</Skeleton></Text>
          <Skeleton className='aiChatSkeletonCode' />
          <Text textStyle='body'><Skeleton>The complete file is open in the panel.</Skeleton></Text>
        </div>
      </div>
      <div className='aiChatUser'>
        <Text textStyle='body' className='aiChatBubble aiChatSkeletonBubble'>
          <Skeleton>Can you add a compact variant?</Skeleton>
        </Text>
      </div>
    </div>
  );
}
