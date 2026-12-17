import { useId, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Button, ContextMenu, ContextMenuTrigger, Icon, MenuContent, MenuItem, Text, TextArea, VisuallyHidden } from '@vega-ui/react';
import { ChevronLeftIcon, ChevronRightIcon, CircleAlertIcon, CopyIcon, PencilIcon, RotateCcwIcon } from '@vega-ui/icons';
import { formatCount, type Branch, type UserMessage as Message } from '../data';
import { ContextTokens } from './ContextTokens';
import { Hint } from './Controls';
import { FileChip } from './FileChip';

interface BranchSwitcherProps {
  branch: Branch
  disabled: boolean
  onShow: (index: number) => void
}

function BranchSwitcher({ branch, disabled, onShow }: BranchSwitcherProps) {
  const total = branch.versions.length;
  const index = branch.index;

  return (
    <div className='aiChatBranch' role='group' aria-label='Message versions'>
      <Button square size='sm' variant='secondary' appearance='transparent' aria-label='Previous version' disabled={disabled || index === 0} onClick={() => onShow(index - 1)}>
        <Icon size='sm' className='aiChatMirror'><ChevronLeftIcon /></Icon>
      </Button>
      <Text textStyle='caption' className='aiChatMuted aiChatNumber' aria-live='polite'>
        <VisuallyHidden>Version </VisuallyHidden>
        {`${formatCount.format(index + 1)} / ${formatCount.format(total)}`}
      </Text>
      <Button square size='sm' variant='secondary' appearance='transparent' aria-label='Next version' disabled={disabled || index === total - 1} onClick={() => onShow(index + 1)}>
        <Icon size='sm' className='aiChatMirror'><ChevronRightIcon /></Icon>
      </Button>
    </div>
  );
}

interface EditFormProps {
  text: string
  onCancel: () => void
  onSave: (text: string) => void
}

function EditForm({ text, onCancel, onSave }: EditFormProps) {
  const [draft, setDraft] = useState(text);
  const empty = draft.trim() === '';

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!empty) onSave(draft.trim());
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onCancel();
      return;
    }

    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;

    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  };

  return (
    <form className='aiChatEdit' onSubmit={submit}>
      <TextArea
        autoFocus
        size='sm'
        rows={2}
        aria-label='Edit message'
        className='aiChatEditInput'
        value={draft}
        onChange={(event) => setDraft(event.currentTarget.value)}
        onKeyDown={handleKeyDown}
        onFocus={(event) => event.currentTarget.setSelectionRange(event.currentTarget.value.length, event.currentTarget.value.length)}
      />
      <div className='aiChatEditActions'>
        <Button type='button' size='sm' variant='secondary' appearance='ghost' onClick={onCancel}>Cancel</Button>
        <Button type='submit' size='sm' disabled={empty}>Save</Button>
      </div>
    </form>
  );
}

interface UserMessageProps {
  message: Message
  busy: boolean
  sent: boolean
  touch: boolean
  onCopy: (text: string) => void
  onEdit: (text: string) => void
  onRetry: () => void
  onShowBranch: (index: number) => void
}

export function UserMessage({ message, busy, sent, touch, onCopy, onEdit, onRetry, onShowBranch }: UserMessageProps) {
  const headingId = useId();
  const [editing, setEditing] = useState(false);
  const [rising] = useState(sent);

  const save = (text: string) => {
    setEditing(false);
    onEdit(text);
  };

  const article = (
    <article className='aiChatUser' aria-labelledby={headingId} data-sent={rising || undefined}>
      <VisuallyHidden asChild>
        <h2 id={headingId}>You said</h2>
      </VisuallyHidden>
      {message.context && message.context.length > 0 && <ContextTokens items={message.context} className='aiChatUserContext' />}
      {message.files.length > 0 && (
        <ul className='aiChatFiles aiChatUserFiles' aria-label='Attached files'>
          {message.files.map((file) => <FileChip key={file.id} file={file} />)}
        </ul>
      )}
      {editing && <EditForm text={message.text} onCancel={() => setEditing(false)} onSave={save} />}
      {!editing && message.text !== '' && (
        <Text asChild textStyle='body'>
          <p className='aiChatBubble' dir='auto'>{message.text}</p>
        </Text>
      )}
      {message.failed && !editing && (
        <div className='aiChatFailed' role='alert'>
          <Icon size='sm'><CircleAlertIcon /></Icon>
          <Text textStyle='body-sm'>Message not sent. Check your connection and try again.</Text>
          <Button size='sm' variant='secondary' appearance='ghost' onClick={onRetry}>
            <Icon size='sm'><RotateCcwIcon /></Icon>
            Retry
          </Button>
        </div>
      )}
      {!editing && message.text !== '' && (
        <div className='aiChatUserActions' data-branched={message.branch ? true : undefined}>
          {message.branch && message.branch.versions.length > 1 && <BranchSwitcher branch={message.branch} disabled={busy} onShow={onShowBranch} />}
          {!touch && (
            <>
              <Hint label='Copy'>
                <Button square size='sm' variant='secondary' appearance='transparent' aria-label='Copy message' onClick={() => onCopy(message.text)}>
                  <Icon size='sm'><CopyIcon /></Icon>
                </Button>
              </Hint>
              <Hint label='Edit'>
                <Button square size='sm' variant='secondary' appearance='transparent' aria-label='Edit message' disabled={busy} onClick={() => setEditing(true)}>
                  <Icon size='sm'><PencilIcon /></Icon>
                </Button>
              </Hint>
            </>
          )}
        </div>
      )}
    </article>
  );

  if (!touch || editing || message.text === '') return article;

  return (
    <ContextMenu size='sm'>
      <ContextMenuTrigger asChild>{article}</ContextMenuTrigger>
      <MenuContent aria-label='Message actions'>
        <MenuItem onClick={() => onCopy(message.text)}>
          <Icon size='sm'><CopyIcon /></Icon>
          Copy
        </MenuItem>
        <MenuItem disabled={busy} onClick={() => setEditing(true)}>
          <Icon size='sm'><PencilIcon /></Icon>
          Edit
        </MenuItem>
      </MenuContent>
    </ContextMenu>
  );
}
