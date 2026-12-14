import { useId, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import {
  Button, CalendarContent, CalendarDays, CalendarDaysScroller, CalendarHeader, CalendarHeading, CalendarMonthLabel, CalendarMonths,
  CalendarNextButton, CalendarPrevButton, CalendarViewButton, CalendarWeekday, CalendarWeekdays, CalendarYearLabel, CalendarYears, CalendarYearsScroller,
  Combobox, ComboboxIcon, ComboboxInput, ComboboxListbox, ComboboxTrigger, createToastQueue,
  DateField, DateFieldCalendar, DateFieldInput, DateFieldTrigger, DayPickerCell, DayPickerScrollerContent, DayPickerScrollerLayout,
  Dialog, DialogClose, DialogContent, DialogTrigger, Heading, HelperText, Icon, Label, ListboxOption,
  Menu, MenuContent, MenuItem, MenuTrigger, MonthPickerCell, MonthPickerLayout,
  NumberField, NumberFieldDecrementButton, NumberFieldIncrementButton, NumberFieldInput, Popover, PopoverContent, PopoverTrigger,
  Select, SelectCombobox, SelectIcon, SelectListbox, SelectOption, SelectValue, Switch, SwitchIndicator, SwitchInput,
  Tabs, TabsList, TabsPanel, TabsTab, Text, TextField, TextFieldInput, Toast, ToastClose, ToastRegion, Tooltip, TooltipContent, TooltipTrigger,
  useToastContext, YearPickerCell, YearPickerScrollerContent, YearPickerScrollerLayout,
} from '@vega-ui/react'
import { ACCOUNT_ACTIONS, LANGUAGES, NOTIFICATIONS, ROLES, TIMEZONES } from '../data.ts'
import { Bell, Calendar, Chevron, ChevronLeft, ChevronRight, Close, Gear, Help, Minus, Plus } from '../glyphs.tsx'

const TABS = [
  { value: 'general', label: 'General' },
  { value: 'notifications', label: 'Notifications' },
  { value: 'security', label: 'Security' },
]

const DESCRIPTION = 'Manage how Northwind works for your team, what you hear about, and who can sign in.'
const SESSIONS = 'You are signed in on 3 devices. Signing out everywhere ends every session except this one.'

const field = { display: 'grid', gap: 'var(--spacing-3)' } as const
const closeButton = { flexShrink: 0, '--button-size': '24px', '--button-br-ratio': 0.5 } as CSSProperties

const notices = createToastQueue<{ title: string }>()

const Notice = () => {
  const { content } = useToastContext<{ title: string }>()

  return (
    <Toast aria-label={content.title} style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
      <Text textStyle='label' style={{ flex: 1 }}>{content.title}</Text>
      <ToastClose asChild>
        <Button square size='sm' variant='secondary' appearance='ghost' aria-label='Dismiss' style={closeButton}><Icon size='xs'><Close /></Icon></Button>
      </ToastClose>
    </Toast>
  )
}

const IconAction = ({ label, children }: { label: string, children: ReactNode }) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <Button square size='sm' variant='secondary' appearance='ghost' aria-label={label}><Icon>{children}</Icon></Button>
    </TooltipTrigger>
    <TooltipContent><Text textStyle='body-sm'>{label}</Text></TooltipContent>
  </Tooltip>
)

const RenewalCalendar = () => (
  <DateFieldCalendar aria-label='Choose renewal date'>
    <CalendarHeader>
      <CalendarPrevButton square aria-label='Previous month'><Icon><ChevronLeft /></Icon></CalendarPrevButton>
      <CalendarHeading>
        <CalendarViewButton view='month'><CalendarMonthLabel /></CalendarViewButton>
        <CalendarViewButton view='year'><CalendarYearLabel /></CalendarViewButton>
      </CalendarHeading>
      <CalendarNextButton square aria-label='Next month'><Icon><ChevronRight /></Icon></CalendarNextButton>
    </CalendarHeader>
    <CalendarContent>
      <CalendarDays>
        <CalendarWeekdays><CalendarWeekday /></CalendarWeekdays>
        <CalendarDaysScroller>
          <DayPickerScrollerContent><DayPickerScrollerLayout><DayPickerCell /></DayPickerScrollerLayout></DayPickerScrollerContent>
        </CalendarDaysScroller>
      </CalendarDays>
      <CalendarMonths><MonthPickerLayout><MonthPickerCell /></MonthPickerLayout></CalendarMonths>
      <CalendarYears>
        <CalendarYearsScroller>
          <YearPickerScrollerContent><YearPickerScrollerLayout><YearPickerCell /></YearPickerScrollerLayout></YearPickerScrollerContent>
        </CalendarYearsScroller>
      </CalendarYears>
    </CalendarContent>
  </DateFieldCalendar>
)

export const SettingsVega = () => {
  const id = useId()
  const [query, setQuery] = useState('')
  const [inviteOpen, setInviteOpen] = useState(false)
  const zones = TIMEZONES.filter((zone) => zone.toLowerCase().includes(query.trim().toLowerCase()))

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    notices.add({ title: 'Settings saved' }, { timeout: 4000 })
  }

  const invite = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setInviteOpen(false)
    notices.add({ title: 'Invite sent' }, { timeout: 4000 })
  }

  return (
    <main style={{ maxWidth: 720, marginInline: 'auto', padding: 'var(--spacing-8)', display: 'grid', gap: 'var(--spacing-10)' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-4)', flexWrap: 'wrap' }}>
        <div style={{ display: 'grid', gap: 'var(--spacing-2)' }}>
          <Heading as='h1' textStyle='heading-sm'>Workspace settings</Heading>
          <Text textStyle='body' style={{ color: 'var(--label-secondary)' }}>{DESCRIPTION}</Text>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)' }}>
          <IconAction label='Help'><Help /></IconAction>
          <IconAction label='Notifications'><Bell /></IconAction>
          <Menu>
            <MenuTrigger asChild>
              <Button square size='sm' variant='secondary' appearance='ghost' aria-label='Account'><Icon><Gear /></Icon></Button>
            </MenuTrigger>
            <MenuContent>
              {ACCOUNT_ACTIONS.map((action) => <MenuItem key={action}>{action}</MenuItem>)}
            </MenuContent>
          </Menu>
          <Dialog open={inviteOpen} onChangeOpen={setInviteOpen}>
            <DialogTrigger asChild><Button size='sm'>Invite</Button></DialogTrigger>
            <DialogContent aria-labelledby={`${id}-invite`}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Heading id={`${id}-invite`} as='h2' textStyle='title'>Invite a member</Heading>
                <DialogClose asChild>
                  <Button square size='sm' aria-label='Close' variant='secondary' appearance='ghost' style={closeButton}><Icon size='xs'><Close /></Icon></Button>
                </DialogClose>
              </div>
              <form noValidate onSubmit={invite} style={{ display: 'grid', gap: 'var(--spacing-8)', marginBlockStart: 'var(--spacing-8)' }}>
                <div style={field}>
                  <Label htmlFor={`${id}-email`}>Email</Label>
                  <TextField><TextFieldInput id={`${id}-email`} name='email' type='email' placeholder='name@northwind.io' /></TextField>
                </div>
                <div style={field}>
                  <Label htmlFor={`${id}-role`}>Role</Label>
                  <Select defaultValue='Editor'>
                    <SelectCombobox id={`${id}-role`}><SelectValue /><SelectIcon><Chevron /></SelectIcon></SelectCombobox>
                    <SelectListbox>{ROLES.map((role) => <SelectOption key={role} value={role}>{role}</SelectOption>)}</SelectListbox>
                  </Select>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-4)' }}>
                  <DialogClose asChild><Button size='sm' type='button' variant='secondary' appearance='ghost'>Cancel</Button></DialogClose>
                  <Button size='sm' type='submit'>Send invite</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </header>
      <Tabs defaultValue='general'>
        <TabsList aria-label='Settings sections'>
          {TABS.map((tab) => <TabsTab key={tab.value} value={tab.value}>{tab.label}</TabsTab>)}
        </TabsList>
        <TabsPanel value='general'>
          <form noValidate onSubmit={save} style={{ display: 'grid', gap: 'var(--spacing-8)', paddingBlock: 'var(--spacing-8)' }}>
            <div style={field}>
              <Label htmlFor={`${id}-name`}>Workspace name</Label>
              <TextField><TextFieldInput id={`${id}-name`} name='name' defaultValue='Northwind' /></TextField>
              <HelperText>Shown in invites and email notifications.</HelperText>
            </div>
            <div style={field}>
              <Label htmlFor={`${id}-language`}>Language</Label>
              <Select defaultValue='English'>
                <SelectCombobox id={`${id}-language`}><SelectValue /><SelectIcon><Chevron /></SelectIcon></SelectCombobox>
                <SelectListbox>{LANGUAGES.map((language) => <SelectOption key={language} value={language}>{language}</SelectOption>)}</SelectListbox>
              </Select>
            </div>
            <div style={field}>
              <Label htmlFor={`${id}-zone`}>Time zone</Label>
              <Combobox>
                <TextField>
                  <ComboboxInput id={`${id}-zone`} placeholder='Start typing a city' value={query} onChange={(event) => setQuery(event.target.value)} />
                  <ComboboxTrigger square aria-label='Show time zones'><ComboboxIcon><Chevron /></ComboboxIcon></ComboboxTrigger>
                </TextField>
                <ComboboxListbox aria-label='Time zones'>
                  {zones.map((zone) => <ListboxOption key={zone} value={zone}>{zone}</ListboxOption>)}
                </ComboboxListbox>
              </Combobox>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--spacing-8)' }}>
              <div style={field}>
                <Label htmlFor={`${id}-renewal`}>Renewal date</Label>
                <DateField format='MM/dd/yyyy' defaultValue='2027-01-15'>
                  <DateFieldInput id={`${id}-renewal`} placeholder='mm/dd/yyyy' />
                  <Popover placement='bottom-end'>
                    <PopoverTrigger asChild>
                      <DateFieldTrigger square aria-label='Choose renewal date'><Icon><Calendar /></Icon></DateFieldTrigger>
                    </PopoverTrigger>
                    <PopoverContent><RenewalCalendar /></PopoverContent>
                  </Popover>
                </DateField>
              </div>
              <div style={field}>
                <Label htmlFor={`${id}-seats`}>Seats</Label>
                <NumberField min={1} max={500} defaultValue={12}>
                  <NumberFieldDecrementButton square aria-label='Remove a seat'><Icon><Minus /></Icon></NumberFieldDecrementButton>
                  <NumberFieldInput id={`${id}-seats`} name='seats' />
                  <NumberFieldIncrementButton square aria-label='Add a seat'><Icon><Plus /></Icon></NumberFieldIncrementButton>
                </NumberField>
              </div>
            </div>
            <div><Button size='sm' type='submit'>Save changes</Button></div>
          </form>
        </TabsPanel>
        <TabsPanel value='notifications'>
          <ul style={{ display: 'grid', gap: 'var(--spacing-8)', margin: 0, padding: 'var(--spacing-8) 0', listStyle: 'none' }}>
            {NOTIFICATIONS.map((item) => (
              <li key={item.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-8)' }}>
                <span style={{ display: 'grid', gap: 'var(--spacing-1)' }}>
                  <Label htmlFor={`${id}-${item.name}`}>{item.label}</Label>
                  <Text id={`${id}-${item.name}-description`} textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>{item.description}</Text>
                </span>
                <Switch style={{ flexShrink: 0 }}>
                  <SwitchInput id={`${id}-${item.name}`} name={item.name} defaultChecked={item.checked} aria-describedby={`${id}-${item.name}-description`} />
                  <SwitchIndicator />
                </Switch>
              </li>
            ))}
          </ul>
        </TabsPanel>
        <TabsPanel value='security'>
          <div style={{ display: 'grid', gap: 'var(--spacing-4)', paddingBlock: 'var(--spacing-8)' }}>
            <Text textStyle='label-lg'>Sessions</Text>
            <Text textStyle='body' style={{ color: 'var(--label-secondary)' }}>{SESSIONS}</Text>
            <div><Button size='sm' variant='secondary' appearance='ghost'>Sign out everywhere</Button></div>
          </div>
        </TabsPanel>
      </Tabs>
      <ToastRegion queue={notices} aria-label='Notifications'><Notice /></ToastRegion>
    </main>
  )
}

export const SettingsNative = () => {
  const id = useId()
  const [tab, setTab] = useState('general')
  const [toast, setToast] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const notify = (title: string) => {
    setToast(title)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(''), 4000)
  }

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    notify('Settings saved')
  }

  const invite = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    dialog.current?.close()
    notify('Invite sent')
  }

  return (
    <main className='page medium'>
      <header className='header'>
        <div className='stack-2'>
          <h1>Workspace settings</h1>
          <p className='muted'>{DESCRIPTION}</p>
        </div>
        <div className='row'>
          <button type='button' className='icon' aria-label='Help' title='Help'><Help /></button>
          <button type='button' className='icon' aria-label='Notifications' title='Notifications'><Bell /></button>
          <button type='button' className='icon' aria-label='Account' popoverTarget={`${id}-menu`}><Gear /></button>
          <div id={`${id}-menu`} popover='auto' role='menu' className='menu'>
            {ACCOUNT_ACTIONS.map((action) => <button key={action} type='button' role='menuitem'>{action}</button>)}
          </div>
          <button type='button' className='primary small' onClick={() => dialog.current?.showModal()}>Invite</button>
          <dialog ref={dialog} aria-labelledby={`${id}-invite`}>
            <div className='row between'>
              <h2 id={`${id}-invite`}>Invite a member</h2>
              <button type='button' className='icon' aria-label='Close' onClick={() => dialog.current?.close()}><Close /></button>
            </div>
            <form noValidate onSubmit={invite} className='stack-8'>
              <div className='field'>
                <label htmlFor={`${id}-email`}>Email</label>
                <input id={`${id}-email`} name='email' type='email' placeholder='name@northwind.io' />
              </div>
              <div className='field'>
                <label htmlFor={`${id}-role`}>Role</label>
                <select id={`${id}-role`} defaultValue='Editor'>{ROLES.map((role) => <option key={role}>{role}</option>)}</select>
              </div>
              <div className='row end'>
                <button type='button' onClick={() => dialog.current?.close()}>Cancel</button>
                <button type='submit' className='primary small'>Send invite</button>
              </div>
            </form>
          </dialog>
        </div>
      </header>
      <div>
        <div role='tablist' aria-label='Settings sections' className='tabs'>
          {TABS.map((item) => (
            <button
              key={item.value}
              type='button'
              role='tab'
              id={`${id}-tab-${item.value}`}
              aria-selected={tab === item.value}
              aria-controls={`${id}-panel-${item.value}`}
              onClick={() => setTab(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div role='tabpanel' id={`${id}-panel-general`} aria-labelledby={`${id}-tab-general`} hidden={tab !== 'general'}>
          <form noValidate onSubmit={save} className='stack-8 pad'>
            <div className='field'>
              <label htmlFor={`${id}-name`}>Workspace name</label>
              <input id={`${id}-name`} name='name' defaultValue='Northwind' />
              <p className='hint'>Shown in invites and email notifications.</p>
            </div>
            <div className='field'>
              <label htmlFor={`${id}-language`}>Language</label>
              <select id={`${id}-language`} defaultValue='English'>{LANGUAGES.map((language) => <option key={language}>{language}</option>)}</select>
            </div>
            <div className='field'>
              <label htmlFor={`${id}-zone`}>Time zone</label>
              <input id={`${id}-zone`} list={`${id}-zones`} placeholder='Start typing a city' />
              <datalist id={`${id}-zones`}>{TIMEZONES.map((zone) => <option key={zone} value={zone} />)}</datalist>
            </div>
            <div className='grid-2'>
              <div className='field'>
                <label htmlFor={`${id}-renewal`}>Renewal date</label>
                <input id={`${id}-renewal`} type='date' defaultValue='2027-01-15' />
              </div>
              <div className='field'>
                <label htmlFor={`${id}-seats`}>Seats</label>
                <input id={`${id}-seats`} name='seats' type='number' min={1} max={500} defaultValue={12} />
              </div>
            </div>
            <div><button type='submit' className='primary small'>Save changes</button></div>
          </form>
        </div>
        <div role='tabpanel' id={`${id}-panel-notifications`} aria-labelledby={`${id}-tab-notifications`} hidden={tab !== 'notifications'}>
          <ul className='list pad'>
            {NOTIFICATIONS.map((item) => (
              <li key={item.name} className='row between'>
                <span className='stack-1'>
                  <label htmlFor={`${id}-${item.name}`}>{item.label}</label>
                  <span id={`${id}-${item.name}-description`} className='muted small'>{item.description}</span>
                </span>
                <input
                  type='checkbox'
                  role='switch'
                  className='switch'
                  id={`${id}-${item.name}`}
                  name={item.name}
                  defaultChecked={item.checked}
                  aria-describedby={`${id}-${item.name}-description`}
                />
              </li>
            ))}
          </ul>
        </div>
        <div role='tabpanel' id={`${id}-panel-security`} aria-labelledby={`${id}-tab-security`} hidden={tab !== 'security'}>
          <div className='stack-4 pad'>
            <strong>Sessions</strong>
            <p className='muted'>{SESSIONS}</p>
            <div><button type='button'>Sign out everywhere</button></div>
          </div>
        </div>
      </div>
      <div role='status' aria-live='polite' className='toast' hidden={toast === ''}>
        {toast}
        <button type='button' className='icon' aria-label='Dismiss' onClick={() => setToast('')}><Close /></button>
      </div>
    </main>
  )
}
