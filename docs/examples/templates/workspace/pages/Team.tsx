import { useId, useState } from 'react';
import {
  AvatarFallback,
  AvatarStack,
  AvatarStackItem,
  Badge,
  Button,
  Heading,
  Icon,
  Meter,
  MeterTrack,
  Skeleton,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
  Text,
} from '@vega-ui/react';
import { UserPlusIcon, UsersIcon } from '@vega-ui/icons';
import type { Invite, Member, Role, Team } from '../data';
import { roleLabels } from '../data';
import { useWorkspace } from '../lib/context';
import { formatCompact, formatNumber, initialsOf } from '../lib/format';
import { useResource } from '../lib/useResource';
import { CloseButton, EmptyState, LoadError, PageHeader, Panel } from '../parts/common';
import { ResponsiveDialog, ResponsiveDialogClose, ResponsiveDialogContent } from '../parts/ResponsiveDialog';
import { InviteDialog } from './team/InviteDialog';
import { InvitesTab } from './team/InvitesTab';
import { MembersTab } from './team/MembersTab';

const STACK_SIZE = 4;

function TeamStack({ members }: { members: Member[] }) {
  const shown = members.slice(0, STACK_SIZE);
  const rest = members.length - shown.length;

  return (
    <div className='workspaceStackRow'>
      <AvatarStack size='sm' role='group' aria-label={`${formatNumber(members.length)} members`}>
        {shown.map((member) => (
          <AvatarStackItem key={member.id} aria-hidden='true'>
            <AvatarFallback>{initialsOf(member.name, member.email)}</AvatarFallback>
          </AvatarStackItem>
        ))}
      </AvatarStack>
      {rest > 0 && <Text textStyle='body-sm' aria-hidden='true' className='workspaceMuted workspaceNumeric'>+{formatCompact(rest)}</Text>}
    </div>
  );
}

function SeatsPanel({ team, loading }: { team: Team | null, loading: boolean }) {
  const { navigate } = useWorkspace();
  const labelId = useId();
  const used = team?.members.length ?? 0;
  const seats = team?.seats ?? 1;
  const free = Math.max(0, seats - used);
  const valueText = `${formatNumber(used)} of ${formatNumber(seats)} seats used`;

  return (
    <Panel
      title='Seats'
      description={loading ? 'Checking seat usage…' : `${formatNumber(free)} ${free === 1 ? 'seat is' : 'seats are'} free. Invites use a seat once accepted.`}
      actions={<Button size='sm' variant='secondary' appearance='ghost' onClick={() => navigate('billing')}>Add seats</Button>}
    >
      <div className='workspaceStack workspaceMeterBlock'>
        <div className='workspaceSplit'>
          <Text id={labelId} textStyle='body-sm'>Used seats</Text>
          <Skeleton loading={loading}>
            <Text textStyle='body-sm' className='workspaceMuted workspaceNumeric'>{valueText}</Text>
          </Skeleton>
        </div>
        <Meter size='sm' value={used} max={seats} high={seats * 0.9} optimum={0} aria-labelledby={labelId} aria-valuetext={valueText}>
          <MeterTrack />
        </Meter>
      </div>
    </Panel>
  );
}

interface RemoveDialogProps {
  member: Member | null
  onClose(): void
  onRemoved(team: Team, member: Member): void
}

function RemoveDialog({ member, onClose, onRemoved }: RemoveDialogProps) {
  const { api } = useWorkspace();
  const titleId = useId();
  const descriptionId = useId();
  const [removing, setRemoving] = useState(false);

  const remove = async () => {
    if (member === null) return;
    setRemoving(true);
    const team = await api.removeMember(member.id);
    setRemoving(false);
    onRemoved(team, member);
  };

  return (
    <ResponsiveDialog open={member !== null} onChangeOpen={(open) => { if (!open) onClose(); }}>
      <ResponsiveDialogContent aria-labelledby={titleId} aria-describedby={descriptionId} className='workspaceDialog' data-size='sm'>
        <div className='workspaceDialogHeader'>
          <Heading id={titleId} as='h2' textStyle='title' className='workspaceBreak'>Remove {member?.name}?</Heading>
          <ResponsiveDialogClose asChild>
            <CloseButton />
          </ResponsiveDialogClose>
        </div>
        <Text id={descriptionId} textStyle='body-sm' className='workspaceMuted workspaceBreak'>
          {member?.email} loses access right away. Their projects and comments stay in the workspace, and the seat becomes free.
        </Text>
        <div className='workspaceDialogFooter'>
          <ResponsiveDialogClose asChild>
            <Button size='sm' variant='secondary' appearance='ghost'>Cancel</Button>
          </ResponsiveDialogClose>
          <Button size='sm' className='workspaceDanger' disabled={removing} onClick={remove}>{removing ? 'Removing…' : 'Remove member'}</Button>
        </div>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}

export function TeamPage() {
  const { api, notify } = useWorkspace();
  const { state, retry, update } = useResource('team');
  const [tab, setTab] = useState('members');
  const [inviting, setInviting] = useState(false);
  const [removing, setRemoving] = useState<Member | null>(null);
  const team = state.status === 'ready' ? state.data : null;
  const loading = state.status === 'loading';
  const alone = team !== null && team.members.length === 1;

  const changeRole = async (member: Member, role: Role) => {
    update(await api.changeRole(member.id, role));
    notify({ tone: 'success', title: 'Role updated', description: `${member.name} is now ${role === 'admin' ? 'an' : 'a'} ${roleLabels[role].toLowerCase()}.` });
  };

  const copyEmail = async (member: Member) => {
    try {
      await navigator.clipboard.writeText(member.email);
      notify({ tone: 'info', title: 'Email copied', description: member.email });
    } catch {
      notify({ tone: 'error', title: 'Could not copy', description: 'Select the address in the table and copy it manually.' });
    }
  };

  const removed = (next: Team, member: Member) => {
    setRemoving(null);
    update(next);
    notify({ tone: 'success', title: 'Member removed', description: `${member.name} no longer has access.` });
  };

  const sent = (next: Team, count: number) => {
    setInviting(false);
    update(next);
    setTab('invites');
    notify({ tone: 'success', title: count === 1 ? 'Invite sent' : `${formatNumber(count)} invites sent`, description: 'They will get an email with a link to join.' });
  };

  const resend = (invite: Invite) => notify({ tone: 'success', title: 'Invite sent again', description: invite.email });

  const revoke = async (invite: Invite) => {
    update(await api.revokeInvite(invite.id));
    notify({ tone: 'info', title: 'Invite revoked', description: `${invite.email} can no longer join with the old link.` });
  };

  const inviteButton = (
    <Button size='sm' onClick={() => setInviting(true)} disabled={team === null}>
      <Icon size='sm'><UserPlusIcon /></Icon>
      Invite
    </Button>
  );

  return (
    <>
      <PageHeader
        title='Team'
        description='Manage who has access to the workspace and what they can do.'
        actions={(
          <>
            {team !== null && !alone && <TeamStack members={team.members} />}
            {!alone && inviteButton}
          </>
        )}
      />
      {state.status === 'error' && <LoadError title='Could not load the team' message={state.message} onRetry={retry} />}
      {state.status !== 'error' && (
        <div className='workspaceSections'>
          <SeatsPanel team={team} loading={loading} />
          {alone && (
            <Panel title='Members'>
              <EmptyState
                icon={<UsersIcon />}
                title='It is just you for now'
                description='Invite teammates by email. They get access as soon as they accept, and each one uses a seat.'
                action={<Button size='sm' onClick={() => setInviting(true)}>Invite your team</Button>}
              />
            </Panel>
          )}
          {!alone && (
            <Tabs value={tab} onChangeValue={setTab} size='sm' className='workspaceTabs'>
              <TabsList aria-label='Team lists'>
                <TabsTab value='members'>
                  Members
                  <Badge appearance='ghost' variant='info' className='workspaceNumeric'>{team ? formatCompact(team.members.length) : '–'}</Badge>
                </TabsTab>
                <TabsTab value='invites'>
                  Pending invites
                  <Badge appearance='ghost' variant='info' className='workspaceNumeric'>{team ? formatCompact(team.invites.length) : '–'}</Badge>
                </TabsTab>
              </TabsList>
              <TabsPanel value='members'>
                <MembersTab members={team?.members ?? null} onChangeRole={changeRole} onRemove={setRemoving} onCopy={copyEmail} />
              </TabsPanel>
              <TabsPanel value='invites'>
                <InvitesTab invites={team?.invites ?? []} onResend={resend} onRevoke={revoke} onInvite={() => setInviting(true)} />
              </TabsPanel>
            </Tabs>
          )}
          {alone && team.invites.length > 0 && (
            <Panel title='Pending invites'>
              <InvitesTab invites={team.invites} onResend={resend} onRevoke={revoke} onInvite={() => setInviting(true)} />
            </Panel>
          )}
        </div>
      )}
      <InviteDialog open={inviting} onChangeOpen={setInviting} onSent={sent} />
      <RemoveDialog member={removing} onClose={() => setRemoving(null)} onRemoved={removed} />
    </>
  );
}
