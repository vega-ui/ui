import { useState, type CSSProperties } from 'react'
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionIcon,
  AccordionItem,
  AccordionTrigger,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Combobox,
  ComboboxIcon,
  ComboboxInput,
  ComboboxListbox,
  ComboboxTrigger,
  Grid,
  GridCell,
  GridRow,
  GridRowGroup,
  IndexedSnapScroller,
  IndexedSnapScrollerContent,
  Listbox,
  ListboxOption,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  PageControl,
  PageControlItem,
  Pagination,
  PaginationItem,
  PaginationLink,
  PaginationList,
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
  SnapScroller,
  SnapScrollerContent,
  Table,
  TableBody,
  TableData,
  TableRow,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
  Text,
  TextField,
  Toolbar,
  ToolbarItem,
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemLabel,
  TreeItemTrigger,
  useIndexedSnapScrollerContext,
} from '@vega-ui/react'
import { Glyph } from '../glyph.tsx'
import { options, range, type Scenarios } from '../scenario.ts'

const GRID_COLUMNS = 20
const TABLE_COLUMNS = 6
const FOLDER_SIZE = 20
const PAGES = 5
const TABS = ['overview', 'activity', 'settings']
const SECTIONS = ['General', 'Members', 'Billing']
const TOOLS = ['Undo', 'Redo', 'Link', 'Image']
const TRAIL = ['Home', 'Projects', 'Spring release', 'Tasks']
const BODY = 'Settings, notifications and access for every member of the project live in one place.'
const SCROLLER: CSSProperties = { height: 400, width: 900, overflow: 'auto' }
const SLIDE: CSSProperties = { display: 'grid', placeItems: 'center', width: '100%', height: 120, flex: '0 0 100%' }
const NATIVE_SNAP: CSSProperties = { display: 'flex', width: 300, overflowX: 'auto', scrollSnapType: 'x mandatory', gap: 12 }
const NATIVE_SLIDE: CSSProperties = { display: 'grid', placeItems: 'center', flex: '0 0 100%', height: 120, scrollSnapAlign: 'start' }

const foldersOf = (count: number) => range(Math.ceil(count / FOLDER_SIZE)).map((folder) => ({
  value: `folder-${folder}`,
  leaves: range(Math.min(FOLDER_SIZE, count - folder * FOLDER_SIZE) - 1).map((leaf) => `folder-${folder}-file-${leaf}`),
}))

const VegaComboboxOptions = ({ count }: { count: number }) => {
  const [text, setText] = useState('')
  const query = text.trim().toLowerCase()
  const matches = options(count).filter((choice) => choice.toLowerCase().includes(query))

  return (
    <Combobox>
      <TextField>
        <ComboboxInput aria-label='Option' value={text} onChange={(event) => setText(event.target.value)} />
        <ComboboxTrigger square aria-label='Show options'><ComboboxIcon><Glyph /></ComboboxIcon></ComboboxTrigger>
      </TextField>
      <ComboboxListbox aria-label='Options' style={{ maxHeight: 300 }}>
        {matches.map((choice) => <ListboxOption key={choice} value={choice}>{choice}</ListboxOption>)}
      </ComboboxListbox>
    </Combobox>
  )
}

const NativeTabs = ({ index }: { index: number }) => {
  const [value, setValue] = useState(TABS[0])

  return (
    <div>
      <div role='tablist' aria-label={`Project ${index}`}>
        {TABS.map((tab) => <button key={tab} type='button' role='tab' aria-selected={tab === value} onClick={() => setValue(tab)}>{tab}</button>)}
      </div>
      {TABS.map((tab) => <div key={tab} role='tabpanel' hidden={tab !== value}>{`Panel ${tab}`}</div>)}
    </div>
  )
}

const IndexedSlide = () => {
  const { index } = useIndexedSnapScrollerContext()

  return <IndexedSnapScrollerContent style={SLIDE}>{index}</IndexedSnapScrollerContent>
}

export const scenarios: Scenarios = {
  listbox: {
    vega: (count) => (
      <Listbox aria-label='Options' defaultValue='Option 1' style={{ width: 260, height: 300, overflow: 'auto' }}>
        {options(count).map((choice) => <ListboxOption key={choice} value={choice}>{choice}</ListboxOption>)}
      </Listbox>
    ),
    native: (count) => (
      <select size={14} aria-label='Options' defaultValue='Option 1' style={{ width: 260, height: 300 }}>
        {options(count).map((choice) => <option key={choice} value={choice}>{choice}</option>)}
      </select>
    ),
  },
  selectOptions: {
    vega: (count) => (
      <Select defaultValue='Option 1'>
        <SelectCombobox aria-label='Option'>
          <SelectValue placeholder='Choose' />
          <SelectIcon><Glyph /></SelectIcon>
        </SelectCombobox>
        <SelectListbox style={{ maxHeight: 300 }}>
          {options(count).map((choice) => <SelectOption key={choice} value={choice}>{choice}</SelectOption>)}
        </SelectListbox>
      </Select>
    ),
    native: (count) => (
      <select aria-label='Option' defaultValue='Option 1'>
        {options(count).map((choice) => <option key={choice} value={choice}>{choice}</option>)}
      </select>
    ),
  },
  comboboxOptions: {
    vega: (count) => <VegaComboboxOptions count={count} />,
    native: (count) => (
      <span>
        <input aria-label='Option' list='combobox-options' />
        <datalist id='combobox-options'>{options(count).map((choice) => <option key={choice} value={choice} />)}</datalist>
      </span>
    ),
  },
  menuItems: {
    vega: (count) => (
      <Menu>
        <MenuTrigger asChild><Button data-open>Actions</Button></MenuTrigger>
        <MenuContent style={{ maxHeight: 400 }}>
          {range(count).map((index) => <MenuItem key={index}>{`Action ${index + 1}`}</MenuItem>)}
        </MenuContent>
      </Menu>
    ),
    native: (count) => (
      <>
        <button type='button' data-open popoverTarget='menu-items'>Actions</button>
        <div id='menu-items' popover='auto' role='menu' style={{ maxHeight: 400 }}>
          {range(count).map((index) => <button key={index} type='button' role='menuitem' style={{ display: 'block' }}>{`Action ${index + 1}`}</button>)}
        </div>
      </>
    ),
  },
  grid: {
    vega: (count) => (
      <div style={SCROLLER} data-scroller>
        <Grid aria-label='Grid' selection='multiple' defaultActive='0:0'>
          <GridRowGroup>
            {range(count).map((row) => (
              <GridRow key={row} row={row}>
                {range(GRID_COLUMNS).map((column) => <GridCell key={column} col={column} style={{ width: 42, height: 32 }}>{column + 1}</GridCell>)}
              </GridRow>
            ))}
          </GridRowGroup>
        </Grid>
      </div>
    ),
    native: (count) => (
      <div style={SCROLLER} data-scroller>
        <table aria-label='Grid'>
          <tbody>
            {range(count).map((row) => (
              <tr key={row}>
                {range(GRID_COLUMNS).map((column) => <td key={column} style={{ width: 42, height: 32 }}>{column + 1}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ),
  },
  table: {
    vega: (count) => (
      <div style={SCROLLER} data-scroller>
        <Table aria-label='Table'>
          <TableBody>
            {range(count).map((row) => (
              <TableRow key={row}>
                {range(TABLE_COLUMNS).map((column) => <TableData key={column}>{`Cell ${row}:${column}`}</TableData>)}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    ),
    native: (count) => (
      <div style={SCROLLER} data-scroller>
        <table aria-label='Table'>
          <tbody>
            {range(count).map((row) => (
              <tr key={row}>
                {range(TABLE_COLUMNS).map((column) => <td key={column}>{`Cell ${row}:${column}`}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ),
  },
  tree: {
    vega: (count) => {
      const folders = foldersOf(count)
      return (
        <div style={{ ...SCROLLER, width: 320 }} data-scroller>
          <Tree aria-label='Files' defaultExpanded={folders.map((folder) => folder.value)} defaultValue='folder-0'>
            {folders.map((folder) => (
              <TreeItem key={folder.value} value={folder.value}>
                <TreeItemLabel><TreeItemTrigger><Glyph /></TreeItemTrigger>{folder.value}</TreeItemLabel>
                <TreeGroup>
                  {folder.leaves.map((leaf) => <TreeItem key={leaf} value={leaf}><TreeItemLabel>{leaf}</TreeItemLabel></TreeItem>)}
                </TreeGroup>
              </TreeItem>
            ))}
          </Tree>
        </div>
      )
    },
    native: (count) => (
      <div style={{ ...SCROLLER, width: 320 }} data-scroller>
        {foldersOf(count).map((folder) => (
          <details key={folder.value} open>
            <summary>{folder.value}</summary>
            <ul>{folder.leaves.map((leaf) => <li key={leaf}>{leaf}</li>)}</ul>
          </details>
        ))}
      </div>
    ),
  },
  tabs: {
    vega: (count) => range(count).map((index) => (
      <Tabs key={index} defaultValue={TABS[0]}>
        <TabsList aria-label={`Project ${index}`}>
          {TABS.map((tab) => <TabsTab key={tab} value={tab}>{tab}</TabsTab>)}
        </TabsList>
        {TABS.map((tab) => <TabsPanel key={tab} value={tab}>{`Panel ${tab}`}</TabsPanel>)}
      </Tabs>
    )),
    native: (count) => range(count).map((index) => <NativeTabs key={index} index={index} />),
  },
  accordion: {
    vega: (count) => range(count).map((index) => (
      <Accordion key={index}>
        {SECTIONS.map((section) => (
          <AccordionItem key={section} value={section}>
            <AccordionHeader>
              <AccordionTrigger>{section}<AccordionIcon><Glyph /></AccordionIcon></AccordionTrigger>
            </AccordionHeader>
            <AccordionContent><Text>{BODY}</Text></AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    )),
    native: (count) => range(count).map((index) => (
      <div key={index}>
        {SECTIONS.map((section) => (
          <details key={section} name={`accordion-${index}`}>
            <summary><h3 style={{ display: 'inline' }}>{section}</h3></summary>
            <p>{BODY}</p>
          </details>
        ))}
      </div>
    )),
  },
  collapsible: {
    vega: (count) => range(count).map((index) => (
      <Collapsible key={index}>
        <CollapsibleTrigger asChild><Button appearance='transparent'>{`Section ${index}`}</Button></CollapsibleTrigger>
        <CollapsibleContent><Text>{BODY}</Text></CollapsibleContent>
      </Collapsible>
    )),
    native: (count) => range(count).map((index) => (
      <details key={index}>
        <summary>{`Section ${index}`}</summary>
        <p>{BODY}</p>
      </details>
    )),
  },
  toolbar: {
    vega: (count) => range(count).map((index) => (
      <Toolbar key={index} aria-label={`Editing ${index}`}>
        {TOOLS.map((tool) => (
          <ToolbarItem key={tool} asChild>
            <Button square size='sm' variant='secondary' appearance='transparent' aria-label={tool}><Glyph /></Button>
          </ToolbarItem>
        ))}
      </Toolbar>
    )),
    native: (count) => range(count).map((index) => (
      <div key={index} role='toolbar' aria-label={`Editing ${index}`}>
        {TOOLS.map((tool) => <button key={tool} type='button' aria-label={tool}><Glyph /></button>)}
      </div>
    )),
  },
  pagination: {
    vega: (count) => range(count).map((index) => (
      <Pagination key={index} aria-label={`Pages ${index}`}>
        <PaginationList>
          <PaginationItem><PaginationLink href='?page=1' aria-label='Previous page'><Glyph /></PaginationLink></PaginationItem>
          {range(PAGES).map((page) => (
            <PaginationItem key={page}><PaginationLink href={`?page=${page + 1}`} current={page === 1}>{page + 1}</PaginationLink></PaginationItem>
          ))}
          <PaginationItem aria-hidden>…</PaginationItem>
          <PaginationItem><PaginationLink href='?page=3' aria-label='Next page'><Glyph /></PaginationLink></PaginationItem>
        </PaginationList>
      </Pagination>
    )),
    native: (count) => range(count).map((index) => (
      <nav key={index} aria-label={`Pages ${index}`}>
        <ul>
          <li><a href='?page=1' aria-label='Previous page'><Glyph /></a></li>
          {range(PAGES).map((page) => (
            <li key={page}><a href={`?page=${page + 1}`} aria-current={page === 1 ? 'page' : undefined}>{page + 1}</a></li>
          ))}
          <li aria-hidden>…</li>
          <li><a href='?page=3' aria-label='Next page'><Glyph /></a></li>
        </ul>
      </nav>
    )),
  },
  breadcrumb: {
    vega: (count) => range(count).map((index) => (
      <Breadcrumb key={index} aria-label={`Breadcrumb ${index}`}>
        <BreadcrumbList>
          {TRAIL.map((crumb, position) => [
            position > 0 && <BreadcrumbSeparator key={`${crumb}-separator`}>/</BreadcrumbSeparator>,
            <BreadcrumbItem key={crumb}><BreadcrumbLink href={`?page=${position}`} current={position === TRAIL.length - 1}>{crumb}</BreadcrumbLink></BreadcrumbItem>,
          ])}
        </BreadcrumbList>
      </Breadcrumb>
    )),
    native: (count) => range(count).map((index) => (
      <nav key={index} aria-label={`Breadcrumb ${index}`}>
        <ol>
          {TRAIL.map((crumb, position) => [
            position > 0 && <li key={`${crumb}-separator`} aria-hidden>/</li>,
            <li key={crumb}><a href={`?page=${position}`} aria-current={position === TRAIL.length - 1 ? 'page' : undefined}>{crumb}</a></li>,
          ])}
        </ol>
      </nav>
    )),
  },
  pageControl: {
    vega: (count) => range(count).map((index) => (
      <PageControl key={index} aria-label={`Slides ${index}`} defaultActive={0}>
        {range(PAGES).map((page) => <PageControlItem key={page} index={page} aria-label={`Slide ${page + 1}`} />)}
      </PageControl>
    )),
    native: (count) => range(count).map((index) => (
      <div key={index} role='group' aria-label={`Slides ${index}`}>
        {range(PAGES).map((page) => <button key={page} type='button' aria-label={`Slide ${page + 1}`} aria-current={page === 0 ? 'true' : undefined} />)}
      </div>
    )),
  },
  snapScroller: {
    vega: (count) => range(count).map((index) => (
      <SnapScroller key={index} style={{ width: 300, gap: 12 }}>
        {range(PAGES).map((page) => <SnapScrollerContent key={page} index={page} style={SLIDE}>{page}</SnapScrollerContent>)}
      </SnapScroller>
    )),
    native: (count) => range(count).map((index) => (
      <div key={index} style={NATIVE_SNAP} data-scroller>
        {range(PAGES).map((page) => <div key={page} style={NATIVE_SLIDE}>{page}</div>)}
      </div>
    )),
  },
  indexedSnapScroller: {
    vega: (count) => range(count).map((index) => (
      <IndexedSnapScroller key={index} style={{ width: 300, gap: 12 }}>
        <IndexedSlide />
      </IndexedSnapScroller>
    )),
    native: (count) => range(count).map((index) => (
      <div key={index} style={NATIVE_SNAP} data-scroller>
        {range(PAGES).map((page) => <div key={page} style={NATIVE_SLIDE}>{page - 2}</div>)}
      </div>
    )),
  },
}
