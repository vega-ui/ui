import { memo, useCallback, useId, useMemo, useState, type MouseEvent } from 'react'
import {
  Avatar, AvatarFallback, Badge, Button, Checkbox, CheckboxCheckedIcon, CheckboxIndeterminateIcon, CheckboxIndicator, CheckboxInput,
  Heading, Icon, Label, Menu, MenuContent, MenuItem, MenuTrigger, Pagination, PaginationItem, PaginationLink, PaginationList,
  Select, SelectCombobox, SelectIcon, SelectListbox, SelectOption, SelectValue,
  Table, TableBody, TableData, TableHead, TableHeading, TableRow, Text, TextField, TextFieldInput, VisuallyHidden,
} from '@vega-ui/react'
import { ALL_ROLES, initialsOf, PAGE_SIZE, ROLES, ROW_ACTIONS, USERS, type User } from '../data.ts'
import { Check, Chevron, ChevronLeft, ChevronRight, Dots, Minus } from '../glyphs.tsx'

const DESCRIPTION = 'Everyone with access to the Northwind workspace. Search, filter by role, and manage each person from the row menu.'
const ROLE_FILTERS = [ALL_ROLES, ...ROLES]
const BADGES = { Active: 'success', Invited: 'info', Suspended: 'warning' } as const

const matches = (user: User, needle: string, role: string) => {
  if (role !== ALL_ROLES && user.role !== role) return false
  if (needle === '') return true
  return user.name.toLowerCase().includes(needle) || user.email.includes(needle)
}

const usePeople = () => {
  const [query, setQuery] = useState('')
  const [role, setRole] = useState(ALL_ROLES)
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<ReadonlySet<number>>(() => new Set())

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return USERS.filter((user) => matches(user, needle, role))
  }, [query, role])

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const previous = Math.max(1, current - 1)
  const next = Math.min(pages, current + 1)
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
  const allSelected = rows.length > 0 && rows.every((row) => selected.has(row.id))
  const someSelected = !allSelected && rows.some((row) => selected.has(row.id))

  const toggle = useCallback((id: number) => setSelected((selection) => {
    const updated = new Set(selection)
    if (updated.has(id)) {
      updated.delete(id)
    } else {
      updated.add(id)
    }
    return updated
  }), [])

  const toggleAll = () => {
    if (allSelected) {
      setSelected(new Set())
      return
    }
    setSelected(new Set(rows.map((row) => row.id)))
  }

  const goTo = (target: number) => (event: MouseEvent) => {
    event.preventDefault()
    setPage(target)
  }

  const changeQuery = (value: string) => {
    setQuery(value)
    setPage(1)
  }

  const changeRole = (value: string) => {
    setRole(value)
    setPage(1)
  }

  return { query, role, current, previous, next, pages, rows, selected, allSelected, someSelected, total: filtered.length, toggle, toggleAll, goTo, changeQuery, changeRole }
}

const pageNumbers = (pages: number) => Array.from({ length: pages }, (_, index) => index + 1)

const VegaRow = memo(({ user, selected, toggle }: { user: User, selected: boolean, toggle: (id: number) => void }) => (
  <TableRow aria-selected={selected}>
    <TableData>
      <Checkbox>
        <CheckboxInput aria-label={`Select ${user.name}`} checked={selected} onChange={() => toggle(user.id)} />
        <CheckboxIndicator><CheckboxCheckedIcon><Check /></CheckboxCheckedIcon></CheckboxIndicator>
      </Checkbox>
    </TableData>
    <TableData>
      <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
        <Avatar size='md' aria-hidden='true'><AvatarFallback>{initialsOf(user.name)}</AvatarFallback></Avatar>
        <span style={{ display: 'grid' }}>
          <Text textStyle='label-lg' style={{ whiteSpace: 'nowrap' }}>{user.name}</Text>
          <Text textStyle='body-sm' style={{ whiteSpace: 'nowrap', color: 'var(--label-secondary)' }}>{user.email}</Text>
        </span>
      </span>
    </TableData>
    <TableData style={{ whiteSpace: 'nowrap' }}>{user.role}</TableData>
    <TableData><Badge variant={BADGES[user.status]}>{user.status}</Badge></TableData>
    <TableData style={{ whiteSpace: 'nowrap', color: 'var(--label-secondary)' }}>{user.lastActive}</TableData>
    <TableData style={{ textAlign: 'end' }}>
      <Menu placement='bottom-end'>
        <MenuTrigger asChild>
          <Button square size='sm' variant='secondary' appearance='ghost' aria-label={`Actions for ${user.name}`}><Icon><Dots /></Icon></Button>
        </MenuTrigger>
        <MenuContent>
          {ROW_ACTIONS.map((action) => <MenuItem key={action}>{action}</MenuItem>)}
        </MenuContent>
      </Menu>
    </TableData>
  </TableRow>
))

export const PeopleVega = () => {
  const id = useId()
  const people = usePeople()

  return (
    <main style={{ maxWidth: 1040, marginInline: 'auto', padding: 'var(--spacing-8)', display: 'grid', gap: 'var(--spacing-8)' }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-2)' }}>
        <Heading as='h1' textStyle='heading-sm'>People</Heading>
        <Text textStyle='body' style={{ color: 'var(--label-secondary)' }}>{DESCRIPTION}</Text>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'end', gap: 'var(--spacing-6)' }}>
        <div style={{ display: 'grid', gap: 'var(--spacing-3)', flex: '1 1 220px' }}>
          <Label htmlFor={`${id}-search`}>Search</Label>
          <TextField>
            <TextFieldInput id={`${id}-search`} type='search' placeholder='Name or email' value={people.query} onChange={(event) => people.changeQuery(event.target.value)} />
          </TextField>
        </div>
        <div style={{ display: 'grid', gap: 'var(--spacing-3)', flex: '0 1 180px' }}>
          <Label htmlFor={`${id}-role`}>Role</Label>
          <Select value={people.role} onChangeValue={(value) => people.changeRole(value ?? ALL_ROLES)}>
            <SelectCombobox id={`${id}-role`}><SelectValue /><SelectIcon><Chevron /></SelectIcon></SelectCombobox>
            <SelectListbox>{ROLE_FILTERS.map((role) => <SelectOption key={role} value={role}>{role}</SelectOption>)}</SelectListbox>
          </Select>
        </div>
      </div>
      <Text textStyle='body-sm' role='status' style={{ color: 'var(--label-secondary)' }}>{`${people.total} people · ${people.selected.size} selected`}</Text>
      <div role='region' aria-label='People' tabIndex={0} style={{ minWidth: 0, overflowX: 'auto', border: '1px solid var(--separator-opaque)', borderRadius: 'var(--radius-4)' }}>
        <Table style={{ width: '100%', borderStyle: 'hidden' }}>
          <TableHead>
            <TableRow>
              <TableHeading scope='col'>
                <Checkbox>
                  <CheckboxInput aria-label='Select all on this page' checked={people.allSelected} indeterminate={people.someSelected} onChange={people.toggleAll} />
                  <CheckboxIndicator>
                    <CheckboxCheckedIcon><Check /></CheckboxCheckedIcon>
                    <CheckboxIndeterminateIcon><Minus /></CheckboxIndeterminateIcon>
                  </CheckboxIndicator>
                </Checkbox>
              </TableHeading>
              <TableHeading scope='col'>Person</TableHeading>
              <TableHeading scope='col'>Role</TableHeading>
              <TableHeading scope='col'>Status</TableHeading>
              <TableHeading scope='col'>Last active</TableHeading>
              <TableHeading scope='col'><VisuallyHidden>Actions</VisuallyHidden></TableHeading>
            </TableRow>
          </TableHead>
          <TableBody>
            {people.rows.map((user) => <VegaRow key={user.id} user={user} selected={people.selected.has(user.id)} toggle={people.toggle} />)}
          </TableBody>
        </Table>
      </div>
      <Pagination aria-label='Pages'>
        <PaginationList>
          <PaginationItem>
            <PaginationLink
              href={`?page=${people.previous}`}
              aria-label='Previous page'
              aria-disabled={people.current === 1 ? 'true' : undefined}
              onClick={people.goTo(people.previous)}
            >
              <Icon><ChevronLeft /></Icon>
            </PaginationLink>
          </PaginationItem>
          {pageNumbers(people.pages).map((number) => (
            <PaginationItem key={number}>
              <PaginationLink href={`?page=${number}`} current={number === people.current} onClick={people.goTo(number)}>{number}</PaginationLink>
            </PaginationItem>
          ))}
          <PaginationItem>
            <PaginationLink
              href={`?page=${people.next}`}
              aria-label='Next page'
              aria-disabled={people.current === people.pages ? 'true' : undefined}
              onClick={people.goTo(people.next)}
            >
              <Icon><ChevronRight /></Icon>
            </PaginationLink>
          </PaginationItem>
        </PaginationList>
      </Pagination>
    </main>
  )
}

const NativeRow = memo(({ user, selected, toggle }: { user: User, selected: boolean, toggle: (id: number) => void }) => (
  <tr aria-selected={selected}>
    <td><input type='checkbox' aria-label={`Select ${user.name}`} checked={selected} onChange={() => toggle(user.id)} /></td>
    <td>
      <span className='person'>
        <span className='avatar' aria-hidden='true'>{initialsOf(user.name)}</span>
        <span className='stack-0'><strong>{user.name}</strong><span className='muted small'>{user.email}</span></span>
      </span>
    </td>
    <td>{user.role}</td>
    <td><span className={`badge ${BADGES[user.status]}`}>{user.status}</span></td>
    <td className='muted'>{user.lastActive}</td>
    <td className='end'>
      <button type='button' className='icon' aria-label={`Actions for ${user.name}`} popoverTarget={`menu-${user.id}`}><Dots /></button>
      <div id={`menu-${user.id}`} popover='auto' role='menu' className='menu'>
        {ROW_ACTIONS.map((action) => <button key={action} type='button' role='menuitem'>{action}</button>)}
      </div>
    </td>
  </tr>
))

export const PeopleNative = () => {
  const id = useId()
  const people = usePeople()

  const markIndeterminate = (input: HTMLInputElement | null) => {
    if (input) input.indeterminate = people.someSelected
  }

  return (
    <main className='page wide'>
      <div className='stack-2'>
        <h1>People</h1>
        <p className='muted'>{DESCRIPTION}</p>
      </div>
      <div className='filters'>
        <div className='field grow'>
          <label htmlFor={`${id}-search`}>Search</label>
          <input id={`${id}-search`} type='search' placeholder='Name or email' value={people.query} onChange={(event) => people.changeQuery(event.target.value)} />
        </div>
        <div className='field'>
          <label htmlFor={`${id}-role`}>Role</label>
          <select id={`${id}-role`} value={people.role} onChange={(event) => people.changeRole(event.target.value)}>
            {ROLE_FILTERS.map((role) => <option key={role}>{role}</option>)}
          </select>
        </div>
      </div>
      <p role='status' className='muted small'>{`${people.total} people · ${people.selected.size} selected`}</p>
      <div role='region' aria-label='People' tabIndex={0} className='scroll'>
        <table>
          <thead>
            <tr>
              <th scope='col'>
                <input type='checkbox' aria-label='Select all on this page' checked={people.allSelected} ref={markIndeterminate} onChange={people.toggleAll} />
              </th>
              <th scope='col'>Person</th>
              <th scope='col'>Role</th>
              <th scope='col'>Status</th>
              <th scope='col'>Last active</th>
              <th scope='col'><span className='sr'>Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {people.rows.map((user) => <NativeRow key={user.id} user={user} selected={people.selected.has(user.id)} toggle={people.toggle} />)}
          </tbody>
        </table>
      </div>
      <nav aria-label='Pages'>
        <ul className='pages'>
          <li>
            <a href={`?page=${people.previous}`} aria-label='Previous page' aria-disabled={people.current === 1 ? 'true' : undefined} onClick={people.goTo(people.previous)}>
              <ChevronLeft />
            </a>
          </li>
          {pageNumbers(people.pages).map((number) => (
            <li key={number}>
              <a href={`?page=${number}`} aria-current={number === people.current ? 'page' : undefined} onClick={people.goTo(number)}>{number}</a>
            </li>
          ))}
          <li>
            <a href={`?page=${people.next}`} aria-label='Next page' aria-disabled={people.current === people.pages ? 'true' : undefined} onClick={people.goTo(people.next)}>
              <ChevronRight />
            </a>
          </li>
        </ul>
      </nav>
    </main>
  )
}
