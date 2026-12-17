import { Icon, MenuItem, Separator } from '@vega-ui/react';
import { FileDownIcon, PencilIcon, PinIcon, PinOffIcon, Share2Icon, Trash2Icon } from '@vega-ui/icons';
import type { Conversation } from '../data';

export type ConversationAction = 'rename' | 'pin' | 'delete' | 'share' | 'export';

interface ConversationActionsProps {
  conversation: Conversation
  extended?: boolean
  onAction: (action: ConversationAction) => void
}

export function ConversationActions({ conversation, extended = false, onAction }: ConversationActionsProps) {
  return (
    <>
      {extended && !conversation.temporary && (
        <MenuItem onClick={() => onAction('share')}>
          <Icon size='sm' className='aiChatMuted'><Share2Icon /></Icon>
          Share…
        </MenuItem>
      )}
      {extended && (
        <MenuItem onClick={() => onAction('export')}>
          <Icon size='sm' className='aiChatMuted'><FileDownIcon /></Icon>
          Export as Markdown
        </MenuItem>
      )}
      {extended && <Separator />}
      <MenuItem onClick={() => onAction('rename')}>
        <Icon size='sm' className='aiChatMuted'><PencilIcon /></Icon>
        Rename
      </MenuItem>
      <MenuItem onClick={() => onAction('pin')}>
        <Icon size='sm' className='aiChatMuted'>{conversation.pinned ? <PinOffIcon /> : <PinIcon />}</Icon>
        {conversation.pinned ? 'Unpin' : 'Pin'}
      </MenuItem>
      <Separator />
      <MenuItem className='aiChatDanger' onClick={() => onAction('delete')}>
        <Icon size='sm'><Trash2Icon /></Icon>
        Delete
      </MenuItem>
    </>
  );
}
