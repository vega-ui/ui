import {
  Button,
  Table,
  TableBody,
  TableData,
  TableHead,
  TableHeading,
  TableRow,
  Text,
} from '@vega-ui/react';
import { MailIcon } from '@vega-ui/icons';
import { roleLabels, type Invite } from '../../data';
import { formatRelative } from '../../lib/format';
import { EmptyState } from '../../parts/common';
import { PagedFooter, usePaged } from '../../parts/PagedFooter';

const PAGE_SIZE = 8;

interface InvitesTabProps {
  invites: Invite[]
  onResend(invite: Invite): void
  onRevoke(invite: Invite): void
  onInvite(): void
}

export function InvitesTab({ invites, onResend, onRevoke, onInvite }: InvitesTabProps) {
  const paged = usePaged(invites, PAGE_SIZE);

  if (invites.length === 0) {
    return (
      <EmptyState
        icon={<MailIcon />}
        title='No pending invites'
        description='People you invite appear here until they accept.'
        action={<Button size='sm' variant='secondary' appearance='ghost' onClick={onInvite}>Invite people</Button>}
      />
    );
  }

  return (
    <div className='workspaceTabBody'>
      <div className='workspaceTableFrame'>
        <Table className='workspaceTable' aria-label='Pending invites'>
          <TableHead>
            <TableRow>
              <TableHeading scope='col'>Email</TableHeading>
              <TableHeading scope='col' className='workspaceRoleColumn'>Role</TableHeading>
              <TableHeading scope='col' className='workspaceHideNarrow workspaceDateColumn'>Sent</TableHeading>
              <TableHeading scope='col' className='workspaceInviteActions'><span className='workspaceVisuallyHidden'>Actions</span></TableHeading>
            </TableRow>
          </TableHead>
          <TableBody>
            {paged.visible.map((invite) => (
              <TableRow key={invite.id}>
                <TableData><Text textStyle='body-sm' className='workspaceBreak'>{invite.email}</Text></TableData>
                <TableData><Text textStyle='body-sm'>{roleLabels[invite.role]}</Text></TableData>
                <TableData className='workspaceHideNarrow'><Text textStyle='body-sm' className='workspaceMuted workspaceNoWrap'>{formatRelative(invite.sentAt)}</Text></TableData>
                <TableData className='workspaceEnd'>
                  <div className='workspaceRowActions'>
                    <Button size='sm' variant='secondary' appearance='transparent' onClick={() => onResend(invite)} aria-label={`Resend invite to ${invite.email}`}>Resend</Button>
                    <Button size='sm' variant='secondary' appearance='transparent' className='workspaceDangerText' onClick={() => onRevoke(invite)} aria-label={`Revoke invite for ${invite.email}`}>Revoke</Button>
                  </div>
                </TableData>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <PagedFooter
        label='Invite pages'
        page={paged.page}
        pageCount={paged.pageCount}
        start={paged.start}
        shown={paged.visible.length}
        total={paged.total}
        onChangePage={paged.setPage}
      />
    </div>
  );
}
