import { Button, Icon } from '@vega-ui/react';
import { CornerDownRightIcon } from '@vega-ui/icons';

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
            <Icon size='xs' className='aiChatMirror aiChatMuted'><CornerDownRightIcon /></Icon>
            <span className='aiChatTruncate' dir='auto'>{item}</span>
          </Button>
        </li>
      ))}
    </ul>
  );
}
