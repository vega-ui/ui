import { useId, useState, type KeyboardEvent } from 'react';
import {
  Badge,
  Button,
  ButtonBase,
  Icon,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Text,
  TextArea,
  VisuallyHidden,
} from '@vega-ui/react';
import { CheckIcon, MessageSquareIcon } from '@vega-ui/icons';
import { count, formatRelative, type Person, type Thread } from '../data';
import { CloseButton, PersonAvatar } from './common';

interface CommentThreadProps {
  thread: Thread
  people: Person[]
  open: boolean
  onChangeOpen: (open: boolean) => void
  onReply: (text: string) => void
  onResolve: () => void
}

export function CommentThread({ thread, people, open, onChangeOpen, onReply, onResolve }: CommentThreadProps) {
  const titleId = useId();
  const [draft, setDraft] = useState('');
  const total = thread.comments.length;
  const empty = total === 0;

  const send = () => {
    const text = draft.trim();
    if (text === '') return;
    onReply(text);
    setDraft('');
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey)) return;
    event.preventDefault();
    send();
  };

  return (
    <Popover open={open} onChangeOpen={onChangeOpen} placement='bottom-end'>
      <PopoverTrigger asChild>
        <ButtonBase variant='secondary' appearance='transparent' className='docsCommentButton' data-open={open || undefined}>
          <Icon size='xs'><MessageSquareIcon /></Icon>
          {!empty && <Badge variant='info' className='docsCount'><span aria-hidden='true'>{count.format(total)}</span></Badge>}
          <VisuallyHidden>{empty ? 'New comment' : `${count.format(total)} ${total === 1 ? 'comment' : 'comments'}`}</VisuallyHidden>
        </ButtonBase>
      </PopoverTrigger>
      <PopoverContent role='dialog' aria-labelledby={titleId} className='docsPopover docsThread'>
        <div className='docsPopoverHead'>
          <Text id={titleId} textStyle='label'>{empty ? 'New comment' : 'Comments'}</Text>
          {!empty && (
            <Button size='sm' variant='secondary' appearance='ghost' className='docsResolve' onClick={onResolve}>
              <Icon size='xs'><CheckIcon /></Icon>
              Resolve
            </Button>
          )}
          <PopoverClose asChild><CloseButton /></PopoverClose>
        </div>
        {!empty && (
          <ol className='docsComments'>
            {thread.comments.map((comment) => {
              const author = people.find((person) => person.id === comment.authorId);

              return (
                <li key={comment.id} className='docsComment'>
                  <PersonAvatar person={author} size='xs' />
                  <div className='docsCommentBody'>
                    <div className='docsCommentMeta'>
                      <Text textStyle='label-sm' className='docsEllipsis'>{author?.name ?? 'Former member'}</Text>
                      <Text textStyle='caption' className='docsMuted docsNoWrap'>{formatRelative(comment.at)}</Text>
                    </div>
                    <Text textStyle='body-sm' className='docsWrap'>{comment.text}</Text>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
        <div className='docsComposer'>
          <TextArea
            size='sm'
            rows={2}
            aria-label={empty ? 'Comment' : 'Reply'}
            placeholder={empty ? 'Add a comment…' : 'Reply…'}
            className='docsComposerInput'
            value={draft}
            autoFocus
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={onKeyDown}
          />
          <Button size='sm' disabled={draft.trim() === ''} aria-keyshortcuts='Meta+Enter' onClick={send}>
            {empty ? 'Comment' : 'Reply'}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
