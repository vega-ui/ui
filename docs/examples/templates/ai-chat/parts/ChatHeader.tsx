import { Badge, Button, Icon, Menu, MenuContent, MenuTrigger, Skeleton, Text, Toggle } from '@vega-ui/react';
import { EllipsisIcon, MenuIcon, MessageCircleDashedIcon, Share2Icon, SquarePenIcon } from '@vega-ui/icons';
import type { Conversation } from '../data';
import { ConversationActions, type ConversationAction } from './ConversationActions';
import { Hint } from './Controls';

interface ChatHeaderProps {
  title: string
  loading: boolean
  conversation?: Conversation
  temporaryDraft: boolean | null
  onOpenChats: () => void
  onNewChat: () => void
  onAction: (action: ConversationAction, id: string) => void
  onTemporary: (temporary: boolean) => void
}

export function ChatHeader({ title, loading, conversation, temporaryDraft, onOpenChats, onNewChat, onAction, onTemporary }: ChatHeaderProps) {
  const temporary = conversation?.temporary ?? temporaryDraft ?? false;

  return (
    <header className='aiChatHeader'>
      <div className='aiChatHeaderSide'>
        <Button square size='sm' variant='secondary' appearance='transparent' aria-label='Open chats' aria-haspopup='dialog' className='aiChatCompactOnly' onClick={onOpenChats}>
          <Icon size='sm'><MenuIcon /></Icon>
        </Button>
      </div>
      <div className='aiChatHeaderTitle'>
        {loading ? (
          <Text textStyle='label'><Skeleton>Usage meter component</Skeleton></Text>
        ) : (
          <Text textStyle='label' className='aiChatTruncate' dir='auto'>{title}</Text>
        )}
        {temporary && (
          <Badge variant='info' appearance='ghost' className='aiChatTemporaryBadge'>
            <Icon size='xs'><MessageCircleDashedIcon /></Icon>
            Temporary
          </Badge>
        )}
      </div>
      <div className='aiChatHeaderSide aiChatHeaderEnd'>
        {conversation && !conversation.temporary && (
          <Hint label='Share chat' placement='bottom'>
            <Button square size='sm' variant='secondary' appearance='transparent' aria-label='Share chat' aria-haspopup='dialog' onClick={() => onAction('share', conversation.id)}>
              <Icon size='sm'><Share2Icon /></Icon>
            </Button>
          </Hint>
        )}
        {conversation && (
          <Menu placement='bottom-end' size='sm'>
            <Hint label='Chat actions' placement='bottom'>
              <MenuTrigger asChild>
                <Button square size='sm' variant='secondary' appearance='transparent' aria-label='Chat actions'>
                  <Icon size='sm'><EllipsisIcon /></Icon>
                </Button>
              </MenuTrigger>
            </Hint>
            <MenuContent>
              <ConversationActions conversation={conversation} extended onAction={(action) => onAction(action, conversation.id)} />
            </MenuContent>
          </Menu>
        )}
        {temporaryDraft !== null && (
          <Hint label={temporaryDraft ? 'Turn off temporary chat' : 'Temporary chat'} placement='bottom'>
            <Toggle square size='sm' aria-label='Temporary chat' pressed={temporaryDraft} className='aiChatTemporaryToggle' onChangePressed={onTemporary}>
              <Icon size='sm'><MessageCircleDashedIcon /></Icon>
            </Toggle>
          </Hint>
        )}
        <Button square size='sm' variant='secondary' appearance='transparent' aria-label='New chat' className='aiChatCompactOnly' onClick={onNewChat}>
          <Icon size='sm'><SquarePenIcon /></Icon>
        </Button>
      </div>
    </header>
  );
}
