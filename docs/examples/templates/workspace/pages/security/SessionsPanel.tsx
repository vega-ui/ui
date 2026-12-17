import { useState, type ReactNode } from 'react';
import {
  Button,
  Icon,
  Table,
  TableBody,
  TableData,
  TableHead,
  TableHeading,
  TableRow,
  Text,
} from '@vega-ui/react';
import { MonitorIcon, SmartphoneIcon, TabletIcon } from '@vega-ui/icons';
import type { DeviceKind, Security, Session } from '../../data';
import { useWorkspace } from '../../lib/context';
import { formatRelative, pluralize } from '../../lib/format';
import { Panel, Status } from '../../parts/common';
import { PagedFooter, usePaged } from '../../parts/PagedFooter';

const PAGE_SIZE = 5;

const deviceIcons: Record<DeviceKind, ReactNode> = {
  desktop: <MonitorIcon />,
  mobile: <SmartphoneIcon />,
  tablet: <TabletIcon />,
};

interface SessionsPanelProps {
  security: Security
  onSaved(security: Security): void
}

export function SessionsPanel({ security, onSaved }: SessionsPanelProps) {
  const { api, notify } = useWorkspace();
  const [pending, setPending] = useState(false);
  const others = security.sessions.filter((session) => !session.current);
  const paged = usePaged(security.sessions, PAGE_SIZE);

  const restore = async (sessions: Session[]) => onSaved(await api.restoreSessions(sessions));

  const revoke = async (session: Session) => {
    onSaved(await api.revokeSessions([session.id]));
    notify({ tone: 'success', title: 'Session revoked', description: `${session.browser} on ${session.system} is signed out.`, action: { label: 'Undo', onAction: () => restore([session]) } });
  };

  const revokeOthers = async () => {
    setPending(true);
    onSaved(await api.revokeSessions(others.map((session) => session.id)));
    setPending(false);
    notify({ tone: 'success', title: 'Signed out everywhere else', description: `${pluralize(others.length, 'session was', 'sessions were')} ended.`, action: { label: 'Undo', onAction: () => restore(others) } });
  };

  return (
    <Panel
      title='Active sessions'
      description='Devices signed in to your account right now.'
      actions={others.length > 0 && (
        <Button size='sm' variant='secondary' appearance='ghost' disabled={pending} onClick={revokeOthers}>Sign out other sessions</Button>
      )}
    >
      <div className='workspaceTabBody'>
        <div className='workspaceTableFrame'>
          <Table className='workspaceTable' aria-label='Active sessions'>
            <TableHead>
              <TableRow>
                <TableHeading scope='col'>Device</TableHeading>
                <TableHeading scope='col' className='workspaceDateColumn'>Last active</TableHeading>
                <TableHeading scope='col' className='workspaceRevokeColumn'><span className='workspaceVisuallyHidden'>Actions</span></TableHeading>
              </TableRow>
            </TableHead>
            <TableBody>
              {paged.visible.map((session) => (
                <TableRow key={session.id}>
                  <TableData>
                    <div className='workspacePerson'>
                      <span className='workspaceCardIcon' aria-hidden='true'><Icon size='sm'>{deviceIcons[session.device]}</Icon></span>
                      <div className='workspacePersonText'>
                        <Text textStyle='label'>{session.browser} on {session.system}</Text>
                        <Text textStyle='caption' className='workspaceMuted workspaceClamp'>{session.location}</Text>
                      </div>
                    </div>
                  </TableData>
                  <TableData>
                    {session.current
                      ? <Status tone='positive'>This device</Status>
                      : <Text textStyle='body-sm' className='workspaceMuted workspaceNoWrap'>{formatRelative(session.lastSeen)}</Text>}
                  </TableData>
                  <TableData className='workspaceEnd'>
                    {!session.current && (
                      <Button size='sm' variant='secondary' appearance='transparent' className='workspaceDangerText' aria-label={`Revoke ${session.browser} on ${session.system}, ${session.location}`} onClick={() => revoke(session)}>Revoke</Button>
                    )}
                  </TableData>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <PagedFooter label='Session pages' page={paged.page} pageCount={paged.pageCount} start={paged.start} shown={paged.visible.length} total={paged.total} onChangePage={paged.setPage} />
      </div>
    </Panel>
  );
}
