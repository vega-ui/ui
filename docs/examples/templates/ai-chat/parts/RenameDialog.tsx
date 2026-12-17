import { useId, useState, type FormEvent } from 'react';
import { Button, Heading, HelperText, Label, TextField, TextFieldInput } from '@vega-ui/react';
import type { Conversation } from '../data';
import { CloseButton } from './Controls';
import { ResponsiveDialog, ResponsiveDialogClose, ResponsiveDialogContent } from './ResponsiveDialog';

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

interface RenameDialogProps {
  container: HTMLElement | null
  compact: boolean
  conversation: Conversation | null
  onClose: () => void
  onRename: (id: string, title: string) => void
}

export function RenameDialog({ container, compact, conversation, onClose, onRename }: RenameDialogProps) {
  const id = useId();
  const [last, setLast] = useState(conversation);
  if (conversation && conversation !== last) setLast(conversation);

  const shown = conversation ?? last;
  const changeOpen = (open: boolean) => {
    if (!open) onClose();
  };

  return (
    <ResponsiveDialog compact={compact} open={conversation !== null} onChangeOpen={changeOpen}>
      <ResponsiveDialogContent container={container} aria-labelledby={`${id}-rename`} className='aiChatDialog'>
        {shown && (
          <RenameForm
            conversation={shown}
            titleId={`${id}-rename`}
            onRename={(title) => {
              onRename(shown.id, title);
              onClose();
            }}
          />
        )}
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
