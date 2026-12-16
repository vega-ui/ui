import { useId, useState, type FormEvent } from 'react';
import { Button, Heading, HelperText, Label, Text, TextField, TextFieldInput } from '@vega-ui/react';
import type { Conversation } from '../data';
import { CloseButton } from './Controls';
import { ResponsiveDialog, ResponsiveDialogClose, ResponsiveDialogContent } from './ResponsiveDialog';

export interface ConversationDialog {
  kind: 'rename' | 'delete'
  conversation: Conversation
}

function RenameForm({ conversation, titleId, onRename }: { conversation: Conversation, titleId: string, onRename: (title: string) => void }) {
  const id = useId();
  const [title, setTitle] = useState(conversation.title);
  const [touched, setTouched] = useState(false);
  const empty = title.trim() === '';
  const invalid = touched && empty;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (!empty) onRename(title.trim());
  };

  return (
    <form className='aiChatDialogForm' onSubmit={submit} noValidate>
      <div className='aiChatDialogHeader'>
        <Heading id={titleId} as='h2' textStyle='title'>Rename chat</Heading>
        <ResponsiveDialogClose asChild>
          <CloseButton label='Close' />
        </ResponsiveDialogClose>
      </div>
      <div className='aiChatSettingField'>
        <Label htmlFor={`${id}-input`}>Name</Label>
        <TextField size='sm'>
          <TextFieldInput
            id={`${id}-input`}
            autoFocus
            value={title}
            maxLength={120}
            aria-invalid={invalid || undefined}
            aria-describedby={`${id}-hint`}
            onChange={(event) => setTitle(event.currentTarget.value)}
            onFocus={(event) => event.currentTarget.select()}
          />
        </TextField>
        <HelperText id={`${id}-hint`} invalid={invalid}>{invalid ? 'Enter a name for the chat.' : 'Only you can see chat names.'}</HelperText>
      </div>
      <div className='aiChatDialogActions'>
        <ResponsiveDialogClose asChild>
          <Button type='button' size='sm' variant='secondary' appearance='ghost'>Cancel</Button>
        </ResponsiveDialogClose>
        <Button type='submit' size='sm'>Rename</Button>
      </div>
    </form>
  );
}

interface ConversationDialogsProps {
  container: HTMLElement | null
  compact: boolean
  dialog: ConversationDialog | null
  onClose: () => void
  onRename: (id: string, title: string) => void
  onDelete: (id: string) => void
}

export function ConversationDialogs({ container, compact, dialog, onClose, onRename, onDelete }: ConversationDialogsProps) {
  const id = useId();
  const [last, setLast] = useState(dialog);
  if (dialog && dialog !== last) setLast(dialog);

  const shown = dialog ?? last;
  const changeOpen = (open: boolean) => {
    if (!open) onClose();
  };

  return (
    <>
      <ResponsiveDialog compact={compact} open={dialog?.kind === 'rename'} onChangeOpen={changeOpen}>
        <ResponsiveDialogContent container={container} aria-labelledby={`${id}-rename`} className='aiChatDialog'>
          {shown && (
            <RenameForm
              conversation={shown.conversation}
              titleId={`${id}-rename`}
              onRename={(title) => {
                onRename(shown.conversation.id, title);
                onClose();
              }}
            />
          )}
        </ResponsiveDialogContent>
      </ResponsiveDialog>
      <ResponsiveDialog compact={compact} open={dialog?.kind === 'delete'} onChangeOpen={changeOpen}>
        <ResponsiveDialogContent container={container} aria-labelledby={`${id}-delete`} aria-describedby={`${id}-delete-text`} className='aiChatDialog aiChatConfirm'>
          <Heading id={`${id}-delete`} as='h2' textStyle='title'>Delete chat?</Heading>
          <Text id={`${id}-delete-text`} asChild textStyle='body-sm' className='aiChatMuted aiChatBreak'>
            <p>{`“${shown?.conversation.title ?? ''}” will be deleted. You can’t undo this.`}</p>
          </Text>
          <div className='aiChatDialogActions'>
            <ResponsiveDialogClose asChild>
              <Button type='button' size='sm' variant='secondary' appearance='ghost'>Cancel</Button>
            </ResponsiveDialogClose>
            <Button
              type='button'
              size='sm'
              className='aiChatDangerFill'
              onClick={() => {
                if (shown) onDelete(shown.conversation.id);
                onClose();
              }}
            >
              Delete
            </Button>
          </div>
        </ResponsiveDialogContent>
      </ResponsiveDialog>
    </>
  );
}
