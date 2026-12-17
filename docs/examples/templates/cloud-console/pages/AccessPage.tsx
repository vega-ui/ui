import { useId, useState, type FormEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Code,
  Heading,
  HelperText,
  Icon,
  Label,
  SelectOption,
  Skeleton,
  Table,
  TableBody,
  TableData,
  TableHead,
  TableHeading,
  TableRow,
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { CheckIcon, CircleAlertIcon, CopyIcon, KeyRoundIcon, PlusIcon, SearchIcon, Trash2Icon, UserPlusIcon } from '@vega-ui/icons';
import type { Access, ApiKey, Role } from '../data';
import { useConsole } from '../lib/context';
import { useResource } from '../lib/useResource';
import { ago, count, initialsOf, mediumDate } from '../format';
import { CloseButton, EmptyState, ErrorState } from '../parts/common';
import { SelectField } from '../parts/fields';
import { Pager, pageOf } from '../parts/Pager';
import { ResponsiveDialog } from '../parts/ResponsiveDialog';

const PAGE_SIZE = 25;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const roles: { id: Role, label: string, description: string }[] = [
  { id: 'owner', label: 'Owner', description: 'Everything, including billing and deleting the workspace' },
  { id: 'admin', label: 'Admin', description: 'Manage clusters, members and keys' },
  { id: 'operator', label: 'Operator', description: 'Scale, restart, upgrade and run incidents' },
  { id: 'viewer', label: 'Viewer', description: 'Read-only access to every page' },
];

const roleLabel = (role: Role) => roles.find((item) => item.id === role)?.label ?? role;

type Update = (access: Access) => void;

function RoleOptions() {
  return roles.map((role) => (
    <SelectOption key={role.id} value={role.id} label={role.label}>
      <span className='cloudConsoleStack'>
        <span>{role.label}</span>
        <Text textStyle='caption' className='cloudConsoleOptionHint'>{role.description}</Text>
      </span>
    </SelectOption>
  ));
}

function InviteDialog({ open, onChangeOpen, onUpdate }: { open: boolean, onChangeOpen(open: boolean): void, onUpdate: Update }) {
  const { api, notify } = useConsole();
  const id = useId();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('operator');
  const [touched, setTouched] = useState(false);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');
  const invalid = touched && !EMAIL_PATTERN.test(email.trim());

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (!EMAIL_PATTERN.test(email.trim())) return;
    setPending(true);
    setFailure('');
    try {
      onUpdate(await api.invite(email.trim(), role));
      notify({ tone: 'success', title: 'Invitation sent', description: `${email.trim()} joins as ${roleLabel(role).toLowerCase()}.` });
      onChangeOpen(false);
    } catch (error) {
      setPending(false);
      setFailure(error instanceof Error ? error.message : 'The invitation was not sent.');
    }
  };

  return (
    <ResponsiveDialog open={open} onChangeOpen={onChangeOpen} aria-labelledby={`${id}-title`}>
        <form noValidate onSubmit={submit}>
          <div className='cloudConsoleDialogHeader'>
            <Heading id={`${id}-title`} as='h2' textStyle='title'>Invite a member</Heading>
            <CloseButton type='button' onClick={() => onChangeOpen(false)} />
          </div>
          <div className='cloudConsoleDialogBody'>
            <div className='cloudConsoleField'>
              <Label size='sm' htmlFor={`${id}-email`}>Email</Label>
              <TextField size='sm'>
                <TextFieldInput id={`${id}-email`} type='email' autoComplete='off' value={email} placeholder='name@company.example' aria-invalid={invalid || undefined} aria-describedby={invalid ? `${id}-email-hint` : undefined} onChange={(event) => setEmail(event.target.value)} />
              </TextField>
              {invalid && <HelperText id={`${id}-email-hint`} size='sm' invalid>Enter an email address like name@company.example.</HelperText>}
            </div>
            <div className='cloudConsoleField'>
              <Label size='sm' htmlFor={`${id}-role`}>Role</Label>
              <SelectField<Role> id={`${id}-role`} value={role} onChangeValue={(next) => { if (next !== null) setRole(next); }} display={roleLabel(role)}>
                <RoleOptions />
              </SelectField>
              <HelperText size='sm'>{roles.find((item) => item.id === role)?.description}</HelperText>
            </div>
            {failure && (
              <Alert variant='error' role='alert'>
                <AlertIcon><CircleAlertIcon /></AlertIcon>
                <AlertContent>
                  <Text>Invitation not sent</Text>
                  <Text textStyle='body-sm'>{failure}</Text>
                </AlertContent>
              </Alert>
            )}
          </div>
          <div className='cloudConsoleDialogFooter'>
            <Button type='button' size='sm' variant='secondary' appearance='ghost' onClick={() => onChangeOpen(false)}>Cancel</Button>
            <Button type='submit' size='sm' disabled={pending}>{pending ? 'Sending…' : failure ? 'Try again' : 'Send invitation'}</Button>
          </div>
        </form>
    </ResponsiveDialog>
  );
}

function Members({ access, onUpdate, onInvite }: { access: Access, onUpdate: Update, onInvite(): void }) {
  const { api, notify } = useConsole();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const text = query.trim().toLowerCase();
  const filtered = access.members.filter((member) => text === '' || member.name.toLowerCase().includes(text) || member.email.includes(text));
  const current = Math.min(page, Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)));
  const rows = pageOf(filtered, current, PAGE_SIZE);

  const changeRole = async (memberId: string, role: Role | null) => {
    if (role === null) return;
    const member = access.members.find((item) => item.id === memberId);
    onUpdate(await api.changeRole(memberId, role));
    notify({ tone: 'success', title: 'Role changed', description: `${member?.name ?? 'Member'} is now ${roleLabel(role).toLowerCase()}.` });
  };

  return (
    <>
      {access.members.length === 1 && (
        <Alert variant='info' className='cloudConsoleAlert'>
          <AlertIcon><UserPlusIcon /></AlertIcon>
          <AlertContent>
            <Text>You are the only member</Text>
            <Text textStyle='body-sm'>Invite your team so someone else can take the pager.</Text>
          </AlertContent>
          <Button variant='secondary' appearance='ghost' size='sm' className='cloudConsoleAlertAction' onClick={onInvite}>Invite</Button>
        </Alert>
      )}
      {access.members.length > 8 && (
        <TextField size='sm' className='cloudConsoleToolbarSearch cloudConsoleSearchWide'>
          <Icon size='sm' className='cloudConsoleFieldIcon'><SearchIcon /></Icon>
          <TextFieldInput type='search' aria-label='Search members' placeholder='Search by name or email' value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
        </TextField>
      )}
      <div className='cloudConsoleTableScroll' role='region' aria-label='Members' tabIndex={0}>
        <Table className='cloudConsoleTable'>
          <TableHead>
            <TableRow>
              <TableHeading scope='col'>Member</TableHeading>
              <TableHeading scope='col' className='cloudConsoleRoleColumn'>Role</TableHeading>
              <TableHeading scope='col' className='cloudConsoleHideTablet cloudConsoleEnd'>Last active</TableHeading>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((member) => (
              <TableRow key={member.id}>
                <TableData className='cloudConsoleNameColumn'>
                  <div className='cloudConsoleRow'>
                    <Avatar size='sm' aria-hidden='true'><AvatarFallback>{initialsOf(member.name)}</AvatarFallback></Avatar>
                    <div className='cloudConsoleStack cloudConsoleShrink'>
                      <Text textStyle='label-sm' className='cloudConsoleTruncate' title={member.name}>{member.name}{member.you && <span className='cloudConsoleMuted'> (you)</span>}</Text>
                      <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleTruncate' title={member.email}>{member.email}</Text>
                    </div>
                  </div>
                </TableData>
                <TableData>
                  {member.you && <Text textStyle='body-sm'>{roleLabel(member.role)}</Text>}
                  {!member.you && (
                    <SelectField<Role> label={`Role of ${member.name}`} value={member.role} onChangeValue={(role) => changeRole(member.id, role)} display={roleLabel(member.role)} className='cloudConsoleRoleSelect'>
                      <RoleOptions />
                    </SelectField>
                  )}
                </TableData>
                <TableData className='cloudConsoleHideTablet cloudConsoleEnd cloudConsoleMuted cloudConsoleNoWrap'>
                  {member.you ? 'Now' : member.lastActive === null ? <Badge variant='neutral'>Invited</Badge> : ago(member.lastActive)}
                </TableData>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {filtered.length === 0 && <Text textStyle='body-sm' className='cloudConsoleMuted cloudConsoleCenter'>Nobody matches “{query}”.</Text>}
      {filtered.length > PAGE_SIZE && <Pager label='Member pages' page={current} pageSize={PAGE_SIZE} total={filtered.length} onChangePage={setPage} />}
    </>
  );
}

function CreateKeyDialog({ open, onChangeOpen, onUpdate }: { open: boolean, onChangeOpen(open: boolean): void, onUpdate: Update }) {
  const { api, notify } = useConsole();
  const id = useId();
  const [name, setName] = useState('');
  const [scope, setScope] = useState<ApiKey['scope']>('read');
  const [touched, setTouched] = useState(false);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');
  const [secret, setSecret] = useState('');
  const [copied, setCopied] = useState(false);
  const invalid = touched && name.trim() === '';

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (name.trim() === '') return;
    setPending(true);
    setFailure('');
    try {
      const result = await api.createKey(name.trim(), scope);
      onUpdate(result.access);
      setSecret(result.secret);
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'The key was not created.');
    }
    setPending(false);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(secret);
      setCopied(true);
    } catch {
      notify({ tone: 'error', title: 'Could not copy', description: 'Select the key and copy it manually.' });
    }
  };

  return (
    <ResponsiveDialog open={open} onChangeOpen={onChangeOpen} aria-labelledby={`${id}-title`}>
        {secret === '' && (
          <form noValidate onSubmit={submit}>
            <div className='cloudConsoleDialogHeader'>
              <Heading id={`${id}-title`} as='h2' textStyle='title'>Create API key</Heading>
              <CloseButton type='button' onClick={() => onChangeOpen(false)} />
            </div>
            <div className='cloudConsoleDialogBody'>
              <div className='cloudConsoleField'>
                <Label size='sm' htmlFor={`${id}-name`}>Name</Label>
                <TextField size='sm'>
                  <TextFieldInput id={`${id}-name`} value={name} placeholder='Deploy pipeline' aria-invalid={invalid || undefined} aria-describedby={`${id}-name-hint`} onChange={(event) => setName(event.target.value)} />
                </TextField>
                <HelperText id={`${id}-name-hint`} size='sm' invalid={invalid}>{invalid ? 'Name the key after what uses it.' : 'Shown in the audit log next to every call.'}</HelperText>
              </div>
              <div className='cloudConsoleField'>
                <Label size='sm' htmlFor={`${id}-scope`}>Access</Label>
                <SelectField<ApiKey['scope']> id={`${id}-scope`} value={scope} onChangeValue={(next) => { if (next !== null) setScope(next); }} display={scope === 'read' ? 'Read only' : 'Read and write'}>
                  <SelectOption value='read'>Read only</SelectOption>
                  <SelectOption value='write'>Read and write</SelectOption>
                </SelectField>
              </div>
              {failure && (
                <Alert variant='error' role='alert'>
                  <AlertIcon><CircleAlertIcon /></AlertIcon>
                  <AlertContent>
                    <Text>Key not created</Text>
                    <Text textStyle='body-sm'>{failure}</Text>
                  </AlertContent>
                </Alert>
              )}
            </div>
            <div className='cloudConsoleDialogFooter'>
              <Button type='button' size='sm' variant='secondary' appearance='ghost' onClick={() => onChangeOpen(false)}>Cancel</Button>
              <Button type='submit' size='sm' disabled={pending}>{pending ? 'Creating…' : failure ? 'Try again' : 'Create key'}</Button>
            </div>
          </form>
        )}
        {secret !== '' && (
          <>
            <div className='cloudConsoleDialogHeader'>
              <Heading id={`${id}-title`} as='h2' textStyle='title'>Copy your key now</Heading>
            </div>
            <div className='cloudConsoleDialogBody'>
              <Text textStyle='body-sm' className='cloudConsoleMuted'>This is the only time the full key is shown. Store it in your secret manager.</Text>
              <div className='cloudConsoleSecret'>
                <Code textStyle='caption' className='cloudConsoleBreak'>{secret}</Code>
                <Button size='sm' variant='secondary' appearance='ghost' onClick={copy}>
                  <Icon size='sm'>{copied ? <CheckIcon /> : <CopyIcon />}</Icon>
                  {copied ? 'Copied' : 'Copy'}
                </Button>
              </div>
            </div>
            <div className='cloudConsoleDialogFooter'>
              <Button size='sm' onClick={() => onChangeOpen(false)}>Done</Button>
            </div>
          </>
        )}
    </ResponsiveDialog>
  );
}

function RevokeDialog({ apiKey, onClose, onUpdate }: { apiKey: ApiKey | null, onClose(): void, onUpdate: Update }) {
  const { api, notify } = useConsole();
  const id = useId();
  const [pending, setPending] = useState(false);
  const [shown, setShown] = useState(apiKey);
  if (apiKey !== null && apiKey !== shown) setShown(apiKey);
  const current = apiKey ?? shown;

  const revoke = async () => {
    if (current === null) return;
    setPending(true);
    onUpdate(await api.revokeKey(current.id));
    setPending(false);
    notify({ tone: 'success', title: 'Key revoked', description: `${current.name} stops working immediately.` });
    onClose();
  };

  return (
    <ResponsiveDialog open={apiKey !== null} onChangeOpen={(open) => { if (!open) onClose(); }} role='alertdialog' aria-labelledby={`${id}-title`} aria-describedby={`${id}-text`}>
        <div className='cloudConsoleDialogHeader'>
          <Heading id={`${id}-title`} as='h2' textStyle='title' className='cloudConsoleBreak'>Revoke {current?.name}?</Heading>
        </div>
        <div className='cloudConsoleDialogBody'>
          <Text id={`${id}-text`} textStyle='body-sm' className='cloudConsoleMuted'>
            Anything using <Code textStyle='caption'>{current?.prefix}…</Code> loses access right away.{current?.lastUsed !== null && current !== null ? ` It was last used ${ago(current.lastUsed)}.` : ' It has never been used.'}
          </Text>
        </div>
        <div className='cloudConsoleDialogFooter'>
          <Button size='sm' variant='secondary' appearance='ghost' onClick={onClose}>Cancel</Button>
          <Button size='sm' className='cloudConsoleDanger' disabled={pending} onClick={revoke}>{pending ? 'Revoking…' : 'Revoke key'}</Button>
        </div>
    </ResponsiveDialog>
  );
}

function Keys({ access, onUpdate, onCreate }: { access: Access, onUpdate: Update, onCreate(): void }) {
  const [revoking, setRevoking] = useState<ApiKey | null>(null);

  if (access.keys.length === 0) {
    return (
      <div className='cloudConsolePanel'>
        <EmptyState
          icon={<KeyRoundIcon />}
          title='No API keys'
          description='Keys let CI pipelines and scripts call the console API. Each key is shown once.'
          action={<Button variant='primary' appearance='ghost' size='sm' onClick={onCreate}><Icon size='sm'><PlusIcon /></Icon>Create key</Button>}
        />
      </div>
    );
  }

  return (
    <>
      <div className='cloudConsoleTableScroll' role='region' aria-label='API keys' tabIndex={0}>
        <Table className='cloudConsoleTable'>
          <TableHead>
            <TableRow>
              <TableHeading scope='col'>Key</TableHeading>
              <TableHeading scope='col'>Access</TableHeading>
              <TableHeading scope='col' className='cloudConsoleHideTablet'>Created</TableHeading>
              <TableHeading scope='col' className='cloudConsoleEnd'>Last used</TableHeading>
              <TableHeading scope='col' className='cloudConsoleMenuColumn'><span className='cloudConsoleVisuallyHidden'>Revoke</span></TableHeading>
            </TableRow>
          </TableHead>
          <TableBody>
            {access.keys.map((apiKey) => (
              <TableRow key={apiKey.id}>
                <TableData className='cloudConsoleNameColumn'>
                  <div className='cloudConsoleStack'>
                    <Text textStyle='label-sm' className='cloudConsoleClamp'>{apiKey.name}</Text>
                    <Code textStyle='caption' className='cloudConsoleSelfStart'>{apiKey.prefix}…</Code>
                  </div>
                </TableData>
                <TableData><Badge variant={apiKey.scope === 'write' ? 'warning' : 'neutral'}>{apiKey.scope === 'write' ? 'Read and write' : 'Read only'}</Badge></TableData>
                <TableData className='cloudConsoleHideTablet cloudConsoleMuted cloudConsoleNoWrap'>{mediumDate.format(apiKey.createdAt)}</TableData>
                <TableData className='cloudConsoleEnd cloudConsoleMuted cloudConsoleNoWrap'>{apiKey.lastUsed === null ? 'Never' : ago(apiKey.lastUsed)}</TableData>
                <TableData>
                  <Button square size='sm' variant='secondary' appearance='transparent' aria-label={`Revoke ${apiKey.name}`} onClick={() => setRevoking(apiKey)}>
                    <Icon size='sm'><Trash2Icon /></Icon>
                  </Button>
                </TableData>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <RevokeDialog apiKey={revoking} onClose={() => setRevoking(null)} onUpdate={onUpdate} />
    </>
  );
}

export function AccessSettings({ section, intent }: { section: 'team' | 'keys', intent?: string }) {
  const { state, retry, update } = useResource('access');
  const [inviting, setInviting] = useState(intent === 'invite');
  const [creating, setCreating] = useState(intent === 'new-key');
  const [round, setRound] = useState(0);

  const invite = () => {
    setRound(round + 1);
    setInviting(true);
  };

  const createKey = () => {
    setRound(round + 1);
    setCreating(true);
  };
  const access = state.status === 'ready' ? state.data : null;

  return (
    <>
      <div className='cloudConsoleSpread'>
        <Text textStyle='body-sm' className='cloudConsoleMuted'>
          {access === null ? 'Loading…' : section === 'team' ? `${count.format(access.members.length)} members` : `${count.format(access.keys.length)} API keys`}
        </Text>
        {section === 'keys' ? (
          <Button variant='primary' appearance='ghost' size='sm' onClick={createKey}>
            <Icon size='sm'><KeyRoundIcon /></Icon>
            Create key
          </Button>
        ) : (
          <Button variant='primary' appearance='ghost' size='sm' onClick={invite}>
            <Icon size='sm'><UserPlusIcon /></Icon>
            Invite
          </Button>
        )}
      </div>
      {state.status === 'error' && <ErrorState title='Members and keys could not be loaded' message={state.message} onRetry={retry} />}
      {state.status === 'loading' && (
        <div className='cloudConsoleTableScroll' aria-busy='true'>
          <Table className='cloudConsoleTable'>
            <TableBody>
              {Array.from({ length: 6 }, (_, index) => (
                <TableRow key={index}>
                  <TableData><div className='cloudConsoleRow'><Skeleton className='cloudConsoleAvatarSkeleton' /><div className='cloudConsoleStack'><Text textStyle='label-sm'><Skeleton>Priya Raman</Skeleton></Text><Text textStyle='caption'><Skeleton>priya.raman@ops.example</Skeleton></Text></div></div></TableData>
                  <TableData><Skeleton>Operator</Skeleton></TableData>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {access !== null && section === 'team' && <Members access={access} onUpdate={update} onInvite={invite} />}
      {access !== null && section === 'keys' && <Keys access={access} onUpdate={update} onCreate={createKey} />}
      <InviteDialog key={`invite-${round}`} open={inviting} onChangeOpen={setInviting} onUpdate={update} />
      <CreateKeyDialog key={`key-${round}`} open={creating} onChangeOpen={setCreating} onUpdate={update} />
    </>
  );
}
