import { useId, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Button,
  Heading,
  HelperText,
  Icon,
  Label,
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
  Text,
  TextField,
  TextFieldInput,
  Token,
  TokenGroup,
  TokenList,
  TokenRemove,
} from '@vega-ui/react';
import { ChevronDownIcon, CircleAlertIcon, XIcon } from '@vega-ui/icons';
import { isEmail, roles, stressInviteEmails, type Role, type Team } from '../../data';
import { useWorkspace } from '../../lib/context';
import { pluralize } from '../../lib/format';
import { CloseButton } from '../../parts/common';
import { ResponsiveDialog, ResponsiveDialogClose, ResponsiveDialogContent } from '../../parts/ResponsiveDialog';

const splitAddresses = (text: string) => text.split(/[\s,;]+/).map((part) => part.trim()).filter((part) => part !== '');

interface InviteFormProps {
  onSent(team: Team, count: number): void
}

function InviteForm({ onSent }: InviteFormProps) {
  const { api } = useWorkspace();
  const id = useId();
  const [emails, setEmails] = useState<string[]>(() => (api.scenario === 'stress' ? stressInviteEmails : []));
  const [text, setText] = useState('');
  const [role, setRole] = useState<Role>('member');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [touched, setTouched] = useState(false);
  const invalid = emails.filter((email) => !isEmail(email));
  const valid = emails.length - invalid.length;

  const commit = (value: string) => {
    const added = splitAddresses(value).filter((email) => !emails.includes(email));
    const unique = added.filter((email, index) => added.indexOf(email) === index);
    if (unique.length > 0) setEmails([...emails, ...unique]);
    setText('');
    setError('');
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && text === '' && emails.length > 0) {
      setEmails(emails.slice(0, -1));
      return;
    }
    const separator = event.key === 'Enter' || event.key === ',' || event.key === ' ';
    if (!separator) return;
    if (event.key === 'Enter' && text.trim() === '') return;
    event.preventDefault();
    commit(text);
  };

  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData('text');
    if (splitAddresses(pasted).length < 2) return;
    event.preventDefault();
    commit(`${text} ${pasted}`);
  };

  const remove = (email: string) => setEmails(emails.filter((item) => item !== email));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    const pending = splitAddresses(text).filter((email) => !emails.includes(email));
    const all = [...emails, ...pending];
    if (pending.length > 0) commit(text);
    if (all.length === 0 || all.some((email) => !isEmail(email))) return;

    setSending(true);
    setError('');
    try {
      const team = await api.invite(all, role);
      onSent(team, all.length);
    } catch (failure) {
      setSending(false);
      setError(failure instanceof Error ? failure.message : 'Invites were not sent.');
    }
  };

  let hint = 'Separate addresses with Enter, a comma or a space. Paste a whole list at once.';
  if (invalid.length > 0) hint = `${pluralize(invalid.length, 'address looks', 'addresses look')} wrong. Fix or remove ${invalid.length === 1 ? 'it' : 'them'} to send.`;
  if (touched && emails.length === 0 && text.trim() === '') hint = 'Add at least one email address.';
  const hintInvalid = invalid.length > 0 || (touched && emails.length === 0);

  let sendLabel = 'Send invites';
  if (valid > 0) sendLabel = `Send ${pluralize(valid, 'invite', 'invites')}`;
  if (sending) sendLabel = 'Sending…';

  return (
    <form noValidate onSubmit={submit} className='workspaceForm'>
      {error && (
        <Alert variant='error' role='alert'>
          <AlertIcon><CircleAlertIcon /></AlertIcon>
          <AlertContent>
            <Text>Invites not sent</Text>
            <Text textStyle='body-sm'>{error}</Text>
          </AlertContent>
        </Alert>
      )}
      <div className='workspaceField'>
        <Label size='sm' htmlFor={`${id}-emails`}>Email addresses</Label>
        <TextField size='sm'>
          <TextFieldInput
            id={`${id}-emails`}
            placeholder='name@company.com'
            autoComplete='off'
            value={text}
            aria-invalid={hintInvalid || undefined}
            aria-describedby={`${id}-hint`}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={onKeyDown}
            onPaste={onPaste}
            onBlur={() => commit(text)}
          />
        </TextField>
        <HelperText id={`${id}-hint`} invalid={hintInvalid} role='status'>{hint}</HelperText>
        {emails.length > 0 && (
          <div className='workspaceTokenScroll'>
            <TokenGroup aria-label={`${pluralize(emails.length, 'invitee', 'invitees')}`} size='sm'>
              <TokenList>
                {emails.map((email) => (
                  <Token key={email} value={email} aria-invalid={!isEmail(email) || undefined} className='workspaceToken'>
                    <span className='workspaceTokenText'>{email}</span>
                    <TokenRemove aria-label={`Remove ${email}`} onClick={() => remove(email)}>
                      <Icon><XIcon strokeWidth={2.5} /></Icon>
                    </TokenRemove>
                  </Token>
                ))}
              </TokenList>
            </TokenGroup>
          </div>
        )}
      </div>
      <div className='workspaceField'>
        <Label size='sm' htmlFor={`${id}-role`}>Role</Label>
        <Select size='sm' value={role} onChangeValue={(value) => setRole(value ?? 'member')}>
          <SelectCombobox id={`${id}-role`} aria-describedby={`${id}-role-hint`}>
            <SelectValue />
            <SelectIcon><ChevronDownIcon /></SelectIcon>
          </SelectCombobox>
          <SelectListbox>
            {roles.map((item) => <SelectOption key={item.value} value={item.value}>{item.label}</SelectOption>)}
          </SelectListbox>
        </Select>
        <HelperText id={`${id}-role-hint`}>{roles.find((item) => item.value === role)?.description}</HelperText>
      </div>
      <div className='workspaceDialogFooter'>
        <ResponsiveDialogClose asChild>
          <Button type='button' size='sm' variant='secondary' appearance='ghost'>Cancel</Button>
        </ResponsiveDialogClose>
        <Button type='submit' size='sm' disabled={sending || invalid.length > 0}>{sendLabel}</Button>
      </div>
    </form>
  );
}

interface InviteDialogProps {
  open: boolean
  onChangeOpen(open: boolean): void
  onSent(team: Team, count: number): void
}

export function InviteDialog({ open, onChangeOpen, onSent }: InviteDialogProps) {
  const titleId = useId();

  return (
    <ResponsiveDialog open={open} onChangeOpen={onChangeOpen}>
      <ResponsiveDialogContent aria-labelledby={titleId} className='workspaceDialog'>
        <div className='workspaceDialogHeader'>
          <Heading id={titleId} as='h2' textStyle='title'>Invite people</Heading>
          <ResponsiveDialogClose asChild>
            <CloseButton />
          </ResponsiveDialogClose>
        </div>
        {open && <InviteForm onSent={onSent} />}
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
