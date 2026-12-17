import { Button } from '@vega-ui/react';

interface FollowUpsProps {
  items: string[]
  onPick: (text: string) => void
}

export function FollowUps({ items, onPick }: FollowUpsProps) {
  return (
    <ul className='aiChatFollowUps' aria-label='Suggested follow-ups'>
      {items.map((item) => (
        <li key={item}>
          <Button size='sm' variant='secondary' appearance='ghost' className='aiChatFollowUp' onClick={() => onPick(item)}>
            <span className='aiChatTruncate' dir='auto'>{item}</span>
          </Button>
        </li>
      ))}
    </ul>
  );
}
