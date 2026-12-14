import { useRef, useState, type CSSProperties } from 'react'
import {
  Button,
  Combobox,
  ComboboxIcon,
  ComboboxInput,
  ComboboxListbox,
  ComboboxTrigger,
  ContextMenu,
  ContextMenuTrigger,
  createToastQueue,
  Dialog,
  DialogContent,
  DialogTrigger,
  Drawer,
  DrawerContent,
  DrawerTrigger,
  ListboxOption,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
  Sheet,
  SheetContent,
  SheetHandle,
  SheetTrigger,
  Text,
  TextField,
  Toast,
  ToastClose,
  ToastRegion,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  useToastContext,
} from '@vega-ui/react'
import { Glyph } from '../glyph.tsx'
import { options, range, type Scenarios } from '../scenario.ts'

const ACTIONS = ['Rename', 'Duplicate', 'Move', 'Share', 'Archive', 'Delete']
const CHOICE_COUNT = 20
const BODY = 'Settings, notifications and access for every member of the project live in one place.'
const DRAWER_STYLE: CSSProperties = { margin: 0, marginInlineStart: 'auto', height: '100%', maxHeight: 'none' }
const SHEET_STYLE: CSSProperties = { margin: 0, marginTop: 'auto', width: '100%', maxWidth: 'none' }

const NativeTooltip = ({ index }: { index: number }) => {
  const tip = useRef<HTMLDivElement>(null)
  const show = () => tip.current?.showPopover()
  const hide = () => tip.current?.hidePopover()

  return (
    <>
      <button type='button' data-trigger onFocus={show} onBlur={hide} onPointerEnter={show} onPointerLeave={hide}>{`Save ${index}`}</button>
      <div ref={tip} popover='manual' role='tooltip'>Saves the draft</div>
    </>
  )
}

const NativeDialog = ({ index, label, style }: { index: number, label: string, style?: CSSProperties }) => {
  const dialog = useRef<HTMLDialogElement>(null)

  return (
    <>
      <button type='button' data-open onClick={() => dialog.current?.showModal()}>{`${label} ${index}`}</button>
      <dialog ref={dialog} aria-label={label} style={style}>
        <p>{BODY}</p>
        <form method='dialog'><button type='submit'>Close</button></form>
      </dialog>
    </>
  )
}

const NativeContextMenu = ({ index }: { index: number }) => {
  const menu = useRef<HTMLDivElement>(null)

  return (
    <>
      <div
        data-trigger
        style={{ display: 'grid', placeItems: 'center', width: 240, height: 80 }}
        onContextMenu={(event) => {
          event.preventDefault()
          menu.current?.showPopover()
        }}
      >
        {`Project ${index}`}
      </div>
      <div ref={menu} popover='auto' role='menu' aria-label='Actions'>
        {ACTIONS.map((action) => <button key={action} type='button' role='menuitem' style={{ display: 'block' }}>{action}</button>)}
      </div>
    </>
  )
}

interface Notice { title: string }

const Notification = () => {
  const { content } = useToastContext<Notice>()

  return (
    <Toast aria-label={content.title}>
      <Text>{content.title}</Text>
      <ToastClose asChild><Button size='sm' square aria-label='Dismiss'><Glyph /></Button></ToastClose>
    </Toast>
  )
}

const VegaToasts = ({ count }: { count: number }) => {
  const [queue] = useState(() => createToastQueue<Notice>())

  return (
    <>
      {range(count).map((index) => <button key={index} type='button' data-add onClick={() => queue.add({ title: `Saved ${index}` })}>{`Add ${index}`}</button>)}
      <ToastRegion queue={queue} aria-label='Notifications'><Notification /></ToastRegion>
    </>
  )
}

const NativeToasts = ({ count }: { count: number }) => {
  const [notices, setNotices] = useState<{ id: number, title: string }[]>([])
  const region = useRef<HTMLElement>(null)
  const add = (title: string) => {
    setNotices((list) => [...list.slice(-2), { id: performance.now(), title }])
    region.current?.showPopover()
  }
  const remove = (id: number) => setNotices((list) => list.filter((notice) => notice.id !== id))

  return (
    <>
      {range(count).map((index) => <button key={index} type='button' data-add onClick={() => add(`Saved ${index}`)}>{`Add ${index}`}</button>)}
      <section ref={region} popover='manual' aria-label='Notifications'>
        {notices.map((notice) => (
          <div key={notice.id} role='status'>
            <span>{notice.title}</span>
            <button type='button' aria-label='Dismiss' onClick={() => remove(notice.id)}><Glyph /></button>
          </div>
        ))}
      </section>
    </>
  )
}

const VegaCombobox = ({ index, choices }: { index: number, choices: string[] }) => {
  const [text, setText] = useState('')
  const query = text.trim().toLowerCase()
  const matches = choices.filter((choice) => choice.toLowerCase().includes(query))

  return (
    <Combobox>
      <TextField>
        <ComboboxInput aria-label={`Option ${index}`} value={text} onChange={(event) => setText(event.target.value)} />
        <ComboboxTrigger square aria-label='Show options'><ComboboxIcon><Glyph /></ComboboxIcon></ComboboxTrigger>
      </TextField>
      <ComboboxListbox aria-label='Options'>
        {matches.map((choice) => <ListboxOption key={choice} value={choice}>{choice}</ListboxOption>)}
      </ComboboxListbox>
    </Combobox>
  )
}

export const scenarios: Scenarios = {
  tooltip: {
    vega: (count) => range(count).map((index) => (
      <Tooltip key={index}>
        <TooltipTrigger asChild><Button data-trigger>{`Save ${index}`}</Button></TooltipTrigger>
        <TooltipContent><Text textStyle='body-sm'>Saves the draft</Text></TooltipContent>
      </Tooltip>
    )),
    native: (count) => range(count).map((index) => <NativeTooltip key={index} index={index} />),
  },
  popover: {
    vega: (count) => range(count).map((index) => (
      <Popover key={index}>
        <PopoverTrigger asChild><Button data-open>{`Details ${index}`}</Button></PopoverTrigger>
        <PopoverContent><Text>{BODY}</Text></PopoverContent>
      </Popover>
    )),
    native: (count) => range(count).map((index) => (
      <span key={index}>
        <button type='button' data-open popoverTarget={`popover-${index}`}>{`Details ${index}`}</button>
        <div id={`popover-${index}`} popover='auto'><p>{BODY}</p></div>
      </span>
    )),
  },
  menu: {
    vega: (count) => range(count).map((index) => (
      <Menu key={index}>
        <MenuTrigger asChild><Button data-open>{`Actions ${index}`}</Button></MenuTrigger>
        <MenuContent>
          {ACTIONS.map((action) => <MenuItem key={action}>{action}</MenuItem>)}
        </MenuContent>
      </Menu>
    )),
    native: (count) => range(count).map((index) => (
      <span key={index}>
        <button type='button' data-open popoverTarget={`menu-${index}`}>{`Actions ${index}`}</button>
        <div id={`menu-${index}`} popover='auto' role='menu'>
          {ACTIONS.map((action) => <button key={action} type='button' role='menuitem' style={{ display: 'block' }}>{action}</button>)}
        </div>
      </span>
    )),
  },
  contextMenu: {
    vega: (count) => range(count).map((index) => (
      <ContextMenu key={index}>
        <ContextMenuTrigger data-trigger style={{ display: 'grid', placeItems: 'center', width: 240, height: 80 }}>{`Project ${index}`}</ContextMenuTrigger>
        <MenuContent aria-label='Actions'>
          {ACTIONS.map((action) => <MenuItem key={action}>{action}</MenuItem>)}
        </MenuContent>
      </ContextMenu>
    )),
    native: (count) => range(count).map((index) => <NativeContextMenu key={index} index={index} />),
  },
  dialog: {
    vega: (count) => range(count).map((index) => (
      <Dialog key={index}>
        <DialogTrigger asChild><Button data-open>{`Settings ${index}`}</Button></DialogTrigger>
        <DialogContent aria-label='Settings'><Text>{BODY}</Text></DialogContent>
      </Dialog>
    )),
    native: (count) => range(count).map((index) => <NativeDialog key={index} index={index} label='Settings' />),
  },
  drawer: {
    vega: (count) => range(count).map((index) => (
      <Drawer key={index} position='end'>
        <DrawerTrigger asChild><Button data-open>{`Filters ${index}`}</Button></DrawerTrigger>
        <DrawerContent aria-label='Filters'><Text>{BODY}</Text></DrawerContent>
      </Drawer>
    )),
    native: (count) => range(count).map((index) => <NativeDialog key={index} index={index} label='Filters' style={DRAWER_STYLE} />),
  },
  sheet: {
    vega: (count) => range(count).map((index) => (
      <Sheet key={index}>
        <SheetTrigger asChild><Button data-open>{`Share ${index}`}</Button></SheetTrigger>
        <SheetContent aria-label='Share'>
          <SheetHandle aria-label='Resize sheet' />
          <Text>{BODY}</Text>
        </SheetContent>
      </Sheet>
    )),
    native: (count) => range(count).map((index) => <NativeDialog key={index} index={index} label='Share' style={SHEET_STYLE} />),
  },
  toast: {
    vega: (count) => <VegaToasts count={count} />,
    native: (count) => <NativeToasts count={count} />,
  },
  select: {
    vega: (count) => {
      const choices = options(CHOICE_COUNT)
      return range(count).map((index) => (
        <Select key={index} defaultValue=''>
          <SelectCombobox aria-label={`Option ${index}`}>
            <SelectValue placeholder='Choose' />
            <SelectIcon><Glyph /></SelectIcon>
          </SelectCombobox>
          <SelectListbox>
            {choices.map((choice) => <SelectOption key={choice} value={choice}>{choice}</SelectOption>)}
          </SelectListbox>
        </Select>
      ))
    },
    native: (count) => {
      const choices = options(CHOICE_COUNT)
      return range(count).map((index) => (
        <select key={index} defaultValue='' aria-label={`Option ${index}`}>
          <option value='' disabled>Choose</option>
          {choices.map((choice) => <option key={choice} value={choice}>{choice}</option>)}
        </select>
      ))
    },
  },
  combobox: {
    vega: (count) => {
      const choices = options(CHOICE_COUNT)
      return range(count).map((index) => <VegaCombobox key={index} index={index} choices={choices} />)
    },
    native: (count) => {
      const choices = options(CHOICE_COUNT)
      return range(count).map((index) => (
        <span key={index}>
          <input aria-label={`Option ${index}`} list={`options-${index}`} />
          <datalist id={`options-${index}`}>{choices.map((choice) => <option key={choice} value={choice} />)}</datalist>
        </span>
      ))
    },
  },
}
