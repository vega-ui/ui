import { useId, useState } from 'react';
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Icon,
  Menu,
  MenuContent,
  MenuItem,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  Separator,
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
  MenuTrigger,
} from '@vega-ui/react';
import { CheckIcon, EllipsisIcon, SearchIcon } from '@vega-ui/icons';
import { roleLabels, roles, type Member, type Role } from '../../data';
import { formatRelative, initialsOf } from '../../lib/format';
import { PagedFooter, usePaged } from '../../parts/PagedFooter';

const PAGE_SIZE = 8;
const skeletonRows = Array.from({ length: PAGE_SIZE }, (_, index) => index);

interface MemberActionsProps {
  member: Member
  onChangeRole(member: Member, role: Role): void
  onRemove(member: Member): void
  onCopy(member: Member): void
}

function MemberActions({ member, onChangeRole, onRemove, onCopy }: MemberActionsProps) {
  const headingId = useId();

  const changeRole = (value: string) => {
    const role = roles.find((item) => item.value === value);
    if (role) onChangeRole(member, role.value);
  };

  return (
    <Menu placement='bottom-end' size='sm'>
      <MenuTrigger asChild>
        <Button square size='sm' variant='secondary' appearance='transparent' aria-label={`Actions for ${member.name}`}>
          <Icon size='sm'><EllipsisIcon /></Icon>
        </Button>
      </MenuTrigger>
      <MenuContent className='workspaceMenu'>
        <MenuRadioGroup aria-labelledby={headingId} value={member.role} onChangeValue={(value) => changeRole(value)}>
          <Text id={headingId} textStyle='caption' className='workspaceMenuHeading'>Role</Text>
          {roles.map((role) => (
            <MenuRadioItem key={role.value} value={role.value}>
              <MenuItemIndicator><CheckIcon /></MenuItemIndicator>
              {role.label}
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
        <Separator />
        <MenuItem onClick={() => onCopy(member)}>Copy email</MenuItem>
        <MenuItem className='workspaceDangerText' onClick={() => onRemove(member)}>Remove from workspace</MenuItem>
      </MenuContent>
    </Menu>
  );
}

function MemberCell({ member }: { member: Member }) {
  return (
    <div className='workspacePerson'>
      <Avatar size='sm' variant={member.you ? 'primary' : 'secondary'} aria-hidden='true'>
        <AvatarFallback>{initialsOf(member.name, member.email)}</AvatarFallback>
      </Avatar>
      <div className='workspacePersonText'>
        <span className='workspacePersonName'>
          <Text textStyle='label-sm' className='workspaceClamp'>{member.name}</Text>
          {member.you && <Badge appearance='ghost' variant='neutral' className='workspaceBadgeSm'>You</Badge>}
        </span>
        <Text textStyle='caption' className='workspaceMuted workspaceBreak'>{member.email}</Text>
      </div>
    </div>
  );
}

function SkeletonRows() {
  return skeletonRows.map((row) => (
    <TableRow key={row}>
      <TableData>
        <div className='workspacePerson'>
          <Skeleton className='workspaceRound workspaceAvatarSkeleton' />
          <div className='workspacePersonText'>
            <Text textStyle='label-sm'><Skeleton>Member name here</Skeleton></Text>
            <Text textStyle='caption'><Skeleton>name.surname@company.com</Skeleton></Text>
          </div>
        </div>
      </TableData>
      <TableData><Text textStyle='body-sm'><Skeleton>Member</Skeleton></Text></TableData>
      <TableData className='workspaceHideNarrow'><Text textStyle='body-sm'><Skeleton>2 hours ago</Skeleton></Text></TableData>
      <TableData />
    </TableRow>
  ));
}

interface MembersTabProps {
  members: Member[] | null
  onChangeRole(member: Member, role: Role): void
  onRemove(member: Member): void
  onCopy(member: Member): void
}

export function MembersTab({ members, onChangeRole, onRemove, onCopy }: MembersTabProps) {
  const searchId = useId();
  const [query, setQuery] = useState('');
  const normalized = query.trim().toLowerCase();
  const matches = (members ?? []).filter((member) => {
    if (normalized === '') return true;
    return member.name.toLowerCase().includes(normalized) || member.email.toLowerCase().includes(normalized);
  });
  const paged = usePaged(matches, PAGE_SIZE);

  return (
    <div className='workspaceTabBody'>
      <TextField size='sm' className='workspaceSearch'>
        <Icon size='sm' className='workspaceSearchIcon' aria-hidden='true'><SearchIcon /></Icon>
        <TextFieldInput
          id={searchId}
          type='search'
          aria-label='Search members'
          placeholder='Search by name or email'
          value={query}
          disabled={members === null}
          onChange={(event) => {
            setQuery(event.target.value);
            paged.setPage(1);
          }}
        />
      </TextField>
      <div className='workspaceTableFrame'>
        <Table className='workspaceTable' aria-label='Members' aria-busy={members === null || undefined}>
          <TableHead>
            <TableRow>
              <TableHeading scope='col'>Member</TableHeading>
              <TableHeading scope='col' className='workspaceRoleColumn'>Role</TableHeading>
              <TableHeading scope='col' className='workspaceHideNarrow workspaceDateColumn'>Last active</TableHeading>
              <TableHeading scope='col' className='workspaceActionColumn'><span className='workspaceVisuallyHidden'>Actions</span></TableHeading>
            </TableRow>
          </TableHead>
          <TableBody>
            {members === null && <SkeletonRows />}
            {members !== null && paged.visible.map((member) => (
              <TableRow key={member.id}>
                <TableData><MemberCell member={member} /></TableData>
                <TableData><Text textStyle='body-sm'>{roleLabels[member.role]}</Text></TableData>
                <TableData className='workspaceHideNarrow'>
                  <Text textStyle='body-sm' className='workspaceMuted workspaceNoWrap'>{member.you ? 'Now' : formatRelative(member.lastActive)}</Text>
                </TableData>
                <TableData className='workspaceEnd'>
                  {member.role !== 'owner' && <MemberActions member={member} onChangeRole={onChangeRole} onRemove={onRemove} onCopy={onCopy} />}
                </TableData>
              </TableRow>
            ))}
            {members !== null && matches.length === 0 && (
              <TableRow>
                <TableData colSpan={4} className='workspaceTableEmpty'>
                  <Text textStyle='body-sm' className='workspaceMuted workspaceBreak'>No members match “{query.trim()}”.</Text>
                </TableData>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <PagedFooter
        label='Member pages'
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
