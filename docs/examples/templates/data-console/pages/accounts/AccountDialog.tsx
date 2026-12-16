import { useId, useState, type FormEvent } from 'react';
import { Button, Heading, HelperText, Label, Text, TextField, TextFieldInput } from '@vega-ui/react';
import type { Account } from '../../data';
import { CloseButton } from '../../parts/CloseButton';
import { ResponsiveDialog, ResponsiveDialogClose, ResponsiveDialogContent } from '../../parts/ResponsiveDialog';

export type DialogMode = 'rename' | 'add';

interface AccountDialogProps {
  container: HTMLElement | null
  compact: boolean
  mode: DialogMode
  account: Account | null
  open: boolean
  onChangeOpen(open: boolean): void
  onSubmit(name: string): void
}

const copy: Record<DialogMode, { title: string, label: string, action: string }> = {
  rename: { title: 'Rename account', label: 'Account name', action: 'Rename' },
  add: { title: 'Add sub-account', label: 'Sub-account name', action: 'Add' },
};

export function AccountDialog({ container, compact, mode, account, open, onChangeOpen, onSubmit }: AccountDialogProps) {
  const titleId = useId();
  const fieldId = useId();
  const hintId = useId();
  const [name, setName] = useState('');
  const [invalid, setInvalid] = useState(false);
  const [openedFor, setOpenedFor] = useState<string | null>(null);
  const text = copy[mode];
  const key = open && account !== null ? `${mode}:${account.id}` : null;

  if (key !== openedFor) {
    setOpenedFor(key);
    setName(mode === 'rename' && account !== null ? account.name : '');
    setInvalid(false);
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (name.trim() === '') {
      setInvalid(true);
      return;
    }
    onSubmit(name.trim());
  };

  return (
    <ResponsiveDialog compact={compact} open={open} onChangeOpen={onChangeOpen}>
      <ResponsiveDialogContent container={container} aria-labelledby={titleId} className='dataConsoleDialog'>
        <div className='dataConsoleDialogHeader'>
          <div className='dataConsoleCardTitle'>
            <Heading id={titleId} as='h2' textStyle='title-sm'>{text.title}</Heading>
            {account !== null && <Text textStyle='body-sm' className='dataConsoleMuted dataConsoleWrap'>{mode === 'add' ? `Under ${account.name}` : `Code ${account.code}`}</Text>}
          </div>
          <ResponsiveDialogClose asChild>
            <CloseButton label='Close' />
          </ResponsiveDialogClose>
        </div>
        <form onSubmit={submit} noValidate className='dataConsoleDialogForm'>
          <div className='dataConsoleField'>
            <Label htmlFor={fieldId} size='sm'>{text.label}</Label>
            <TextField size='sm'>
              <TextFieldInput
                id={fieldId}
                value={name}
                autoFocus
                maxLength={120}
                aria-invalid={invalid || undefined}
                aria-describedby={hintId}
                onChange={(event) => {
                  setName(event.currentTarget.value);
                  setInvalid(false);
                }}
              />
            </TextField>
            <HelperText id={hintId} size='sm' invalid={invalid}>
              {invalid ? 'Enter a name.' : 'Shown in reports and on every entry.'}
            </HelperText>
          </div>
          <div className='dataConsoleActions'>
            <ResponsiveDialogClose asChild>
              <Button size='sm' variant='secondary' appearance='ghost'>Cancel</Button>
            </ResponsiveDialogClose>
            <Button size='sm' type='submit'>{text.action}</Button>
          </div>
        </form>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
