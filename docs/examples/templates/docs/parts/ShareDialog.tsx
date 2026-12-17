import { useEffect, useId, useState, type KeyboardEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Button,
  Heading,
  HelperText,
  Icon,
  Link,
  Menu,
  MenuContent,
  MenuItem,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
  Separator,
  Skeleton,
  Switch,
  SwitchIndicator,
  SwitchInput,
  Text,
  TextField,
  TextFieldInput,
  Token,
  TokenGroup,
  TokenList,
  TokenRemove,
} from '@vega-ui/react';
import { CheckIcon, ChevronDownIcon, CircleAlertIcon, CopyIcon, GlobeIcon, XIcon } from '@vega-ui/icons';
import { count, roleLabels, type Access, type DocsApi, type Person, type Role } from '../data';
import { CloseButton, PersonAvatar } from './common';
import { ResponsiveDialog, ResponsiveDialogClose, ResponsiveDialogContent } from './ResponsiveDialog';
import type { Notify } from './types';

interface ShareDialogProps {
  open: boolean
  onChangeOpen: (open: boolean) => void
  api: DocsApi
  pageId: string
  title: string
  people: Person[]
  meId: string
  notify: Notify
  container: HTMLElement | null
  compact: boolean
}

const invitable: Role[] = ['edit', 'comment', 'view'];

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const emailId = (email: string) => `email:${email}`;

function AccessRow({ access, person, me, onRole, onRemove }: { access: Access, person: Person | undefined, me: boolean, onRole: (role: Role) => void, onRemove: () => void }) {
  const email = person?.email ?? access.personId.replace('email:', '');
  const name = person?.name ?? email;

  return (
    <li className='docsAccessRow'>
      <PersonAvatar person={person ?? { id: access.personId, name: email, email, avatar: null }} size='sm' />
      <span className='docsAccessText'>
        <Text textStyle='body-sm' className='docsEllipsis'>
          {name}
          {me && <span className='docsMuted'> (you)</span>}
        </Text>
        {person && <Text textStyle='caption' className='docsMuted docsEllipsis'>{email}</Text>}
        {!person && <Text textStyle='caption' className='docsMuted'>Invitation sent</Text>}
      </span>
      {access.role === 'owner' && <Text textStyle='body-sm' className='docsMuted docsAccessRole'>Owner</Text>}
      {access.role !== 'owner' && (
        <Menu size='sm' placement='bottom-end'>
          <MenuTrigger asChild>
            <Button size='sm' variant='secondary' appearance='transparent' className='docsAccessRole' aria-label={`${roleLabels[access.role]}, change access for ${name}`}>
              {roleLabels[access.role]}
              <Icon size='xs'><ChevronDownIcon /></Icon>
            </Button>
          </MenuTrigger>
          <MenuContent className='docsMenu'>
            <MenuRadioGroup aria-label={`Access for ${name}`} value={access.role} onChangeValue={(value) => {
              const role = invitable.find((item) => item === value);
              if (role) onRole(role);
            }}>
              {invitable.map((role) => (
                <MenuRadioItem key={role} value={role} keepOpen={false}>
                  {roleLabels[role]}
                  <MenuItemIndicator className='docsMenuEnd'><CheckIcon /></MenuItemIndicator>
                </MenuRadioItem>
              ))}
            </MenuRadioGroup>
            <Separator />
            <MenuItem className='docsDanger' onClick={onRemove}>Remove access</MenuItem>
          </MenuContent>
        </Menu>
      )}
    </li>
  );
}

function ShareBody({ api, pageId, people, meId, notify }: Omit<ShareDialogProps, 'open' | 'onChangeOpen' | 'title' | 'container' | 'compact'>) {
  const id = useId();
  const [access, setAccess] = useState<Access[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [emails, setEmails] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  const [role, setRole] = useState<Role>('edit');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [published, setPublished] = useState(false);
  const link = `https://orbitlabs.example/public/${pageId}`;

  useEffect(() => {
    let active = true;
    api.loadAccess(pageId, attempt).then(
      (list) => {
        if (active) setAccess(list);
      },
      () => {
        if (active) setFailed(true);
      },
    );

    return () => {
      active = false;
    };
  }, [api, pageId, attempt]);

  const removeAccess = (entry: Access) => {
    const index = (access ?? []).indexOf(entry);
    const name = people.find((person) => person.id === entry.personId)?.name ?? entry.personId.replace('email:', '');
    setAccess((current) => (current ?? []).filter((item) => item.personId !== entry.personId));
    notify({
      text: `Removed access for ${name}`,
      actionLabel: 'Undo',
      action: () => setAccess((current) => {
        const list = current ?? [];
        if (list.some((item) => item.personId === entry.personId)) return list;

        return [...list.slice(0, index), entry, ...list.slice(index)];
      }),
    });
  };

  const addDraft = () => {
    const email = draft.trim().replace(/,$/, '');
    if (email === '') return true;
    if (!isEmail(email)) {
      setMessage(`“${email}” is not a full address, like name@company.com.`);
      return false;
    }
    if (emails.includes(email) || access?.some((item) => item.personId === emailId(email))) {
      setMessage(`${email} is already on the list.`);
      return false;
    }
    setEmails((current) => [...current, email]);
    setDraft('');
    setMessage('');

    return true;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && draft === '' && emails.length > 0) {
      setEmails((current) => current.slice(0, -1));
      return;
    }
    if (event.key !== 'Enter' && event.key !== ',') return;
    event.preventDefault();
    addDraft();
  };

  const invite = () => {
    if (!addDraft()) return;
    const pending = draft.trim() === '' ? emails : [...emails, draft.trim()];
    if (pending.length === 0) return;
    setSending(true);
    api.invite(pending).then(
      () => {
        setSending(false);
        setEmails([]);
        setAccess((current) => [...(current ?? []), ...pending.map((email) => ({ personId: emailId(email), role }))]);
        notify({ text: pending.length === 1 ? `Invited ${pending[0]}` : `Invited ${count.format(pending.length)} people` });
      },
      () => {
        setSending(false);
        setMessage('Couldn’t send the invitations. Check your connection and try again.');
      },
    );
  };

  const copy = () => {
    navigator.clipboard.writeText(link).then(
      () => notify({ text: 'Link copied' }),
      () => notify({ text: 'Couldn’t copy. Select the link and copy it.' }),
    );
  };

  return (
    <>
      <div className='docsInvite'>
        <TextField size='sm' className='docsInviteField'>
          <TextFieldInput
            id={`${id}-email`}
            aria-label='Invite by email'
            aria-describedby={`${id}-message`}
            aria-invalid={message !== '' || undefined}
            placeholder='Add people by email'
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              setMessage('');
            }}
            onKeyDown={onKeyDown}
          />
        </TextField>
        <Select size='sm' value={role} onChangeValue={(value) => setRole(value ?? 'edit')} className='docsInviteRole'>
          <SelectCombobox aria-label='Permission for invited people'>
            <SelectValue />
            <SelectIcon><ChevronDownIcon /></SelectIcon>
          </SelectCombobox>
          <SelectListbox>
            {invitable.map((item) => <SelectOption key={item} value={item}>{roleLabels[item]}</SelectOption>)}
          </SelectListbox>
        </Select>
        <Button size='sm' disabled={sending || (emails.length === 0 && draft.trim() === '')} onClick={invite}>
          {sending ? 'Inviting…' : 'Invite'}
        </Button>
      </div>
      {emails.length > 0 && (
        <TokenGroup aria-label='People to invite' size='sm' className='docsInviteTokens'>
          <TokenList>
            {emails.map((email) => (
              <Token key={email} value={email}>
                <span className='docsEllipsis'>{email}</span>
                <TokenRemove aria-label={`Remove ${email}`} onClick={() => setEmails((current) => current.filter((item) => item !== email))}>
                  <Icon><XIcon strokeWidth={2.5} /></Icon>
                </TokenRemove>
              </Token>
            ))}
          </TokenList>
        </TokenGroup>
      )}
      <HelperText id={`${id}-message`} invalid={message !== ''}>
        {message === '' ? 'Press Enter or a comma after each address.' : message}
      </HelperText>
      <div className='docsAccessHead'>
        <Text textStyle='label-sm' id={`${id}-people`}>People with access</Text>
        {access && <Text textStyle='caption' className='docsMuted'>{count.format(access.length)}</Text>}
      </div>
      {failed && (
        <Alert variant='error' textStyle='body-sm' className='docsAccessError'>
          <AlertIcon><CircleAlertIcon /></AlertIcon>
          <AlertContent>
            <Text textStyle='label'>Couldn’t load who has access</Text>
            <Button size='sm' variant='secondary' appearance='ghost' className='docsAlertAction' onClick={() => {
              setFailed(false);
              setAttempt((current) => current + 1);
            }}>Retry</Button>
          </AlertContent>
        </Alert>
      )}
      {!failed && access === null && (
        <ul className='docsAccessList' aria-hidden='true'>
          {[0, 1, 2].map((row) => (
            <li key={row} className='docsAccessRow'>
              <Skeleton className='docsAvatarSkeleton' />
              <span className='docsAccessText'>
                <Text textStyle='body-sm'><Skeleton>Person name</Skeleton></Text>
                <Text textStyle='caption'><Skeleton>person@example.com</Skeleton></Text>
              </span>
            </li>
          ))}
        </ul>
      )}
      {access && (
        <ul className='docsAccessList' aria-labelledby={`${id}-people`}>
          {access.map((item) => (
            <AccessRow
              key={item.personId}
              access={item}
              person={people.find((person) => person.id === item.personId)}
              me={item.personId === meId}
              onRole={(next) => setAccess((current) => (current ?? []).map((entry) => (entry.personId === item.personId ? { ...entry, role: next } : entry)))}
              onRemove={() => removeAccess(item)}
            />
          ))}
        </ul>
      )}
      <Separator />
      <div className='docsPublish'>
        <Icon size='md' className='docsMuted'><GlobeIcon /></Icon>
        <span className='docsAccessText'>
          <Text textStyle='label-sm' id={`${id}-publish`}>Publish to web</Text>
          <Text textStyle='caption' className='docsMuted'>{published ? 'Anyone with the link can view' : 'Only people with access can open'}</Text>
        </span>
        <Switch size='sm'>
          <SwitchInput aria-labelledby={`${id}-publish`} checked={published} onChange={(event) => setPublished(event.target.checked)} />
          <SwitchIndicator />
        </Switch>
      </div>
      {published && (
        <div className='docsPublicLink'>
          <Link href={link} target='_blank' rel='noreferrer' className='docsPublicUrl'>{link}</Link>
          <Button size='sm' variant='secondary' appearance='ghost' onClick={copy}>
            <Icon size='xs'><CopyIcon /></Icon>
            Copy link
          </Button>
        </div>
      )}
    </>
  );
}

export function ShareDialog({ open, onChangeOpen, title, container, compact, ...props }: ShareDialogProps) {
  const titleId = useId();

  return (
    <ResponsiveDialog compact={compact} open={open} onChangeOpen={onChangeOpen}>
      <ResponsiveDialogContent container={container} aria-labelledby={titleId} closedBy='any' className='docsDialog docsShare'>
        <div className='docsDialogHead'>
          <Heading id={titleId} as='h2' textStyle='title' className='docsEllipsis'>Share “{title}”</Heading>
          <ResponsiveDialogClose asChild><CloseButton /></ResponsiveDialogClose>
        </div>
        {open && <ShareBody {...props} />}
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
