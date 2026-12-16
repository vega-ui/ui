'use client';

import { useId, useState, type CSSProperties, type ReactNode } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionIcon,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertIcon,
  Attachment,
  AttachmentThumbnail,
  Avatar,
  AvatarFallback,
  AvatarStack,
  AvatarStackItem,
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  Button,
  ButtonBase,
  Calendar,
  CalendarContent,
  DayPickerCell,
  CalendarDays,
  CalendarHeader,
  CalendarHeading,
  MonthPickerCell,
  CalendarMonthLabel,
  CalendarMonths,
  MonthPickerLayout,
  CalendarNextButton,
  CalendarPrevButton,
  CalendarViewButton,
  CalendarWeekday,
  CalendarWeekdays,
  DayPickerLayout,
  DayPickerScrollerLayout,
  CalendarDaysScroller,
  DayPickerScrollerContent,
  YearPickerCell,
  CalendarYearLabel,
  CalendarYears,
  CalendarYearsScroller,
  YearPickerScrollerContent,
  YearPickerLayout,
  YearPickerScrollerLayout,
  Card,
  Checkbox,
  CheckboxCard,
  CheckboxCardContent,
  CheckboxCardControl,
  CheckboxCheckedIcon,
  CheckboxIndeterminateIcon,
  CheckboxCardControlInput,
  CheckboxCardDescription,
  CheckboxCardTitle,
  CheckboxIndicator,
  CheckboxInput,
  Code,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorField,
  ColorFieldInput,
  ColorFieldTrigger,
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  Combobox,
  ComboboxIcon,
  ComboboxInput,
  ComboboxListbox,
  ComboboxTrigger,
  ContextMenu,
  ContextMenuTrigger,
  DateField,
  DateFieldCalendar,
  DateFieldInput,
  DateFieldTrigger,
  DateRangeField,
  DateRangeFieldCalendar,
  DateRangeFieldInput,
  DateRangeFieldTrigger,
  DateTimeField,
  DateTimeFieldCalendar,
  DateTimeFieldInput,
  DateTimeFieldTrigger,
  DayPicker,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTrigger,
  Fieldset,
  FieldsetLegend,
  FileField,
  FileFieldClear,
  FileFieldInput,
  FileFieldTrigger,
  FileFieldValue,
  FileTarget,
  Grid,
  GridCell,
  GridRow,
  GridRowGroup,
  Heading,
  HelperText,
  Icon,
  IndexedSnapScroller,
  IndexedSnapScrollerContent,
  Kbd,
  KbdShortcut,
  Label,
  Link,
  Listbox,
  ListboxOption,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Meter,
  MeterStack,
  MeterStackSegment,
  MeterTrack,
  MonthField,
  MonthFieldCalendar,
  MonthFieldInput,
  MonthFieldTrigger,
  MonthPicker,
  NumberField,
  NumberFieldDecrementButton,
  NumberFieldIncrementButton,
  NumberFieldInput,
  Option,
  PageControl,
  PageControlItem,
  Pagination,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PasswordField,
  PasswordFieldHiddenIcon,
  PasswordFieldInput,
  PasswordFieldShownIcon,
  PasswordFieldToggle,
  PhoneField,
  PhoneFieldInput,
  PinField,
  PinFieldInput,
  PinFieldSlot,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Progress,
  ProgressTrack,
  Radio,
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  SegmentedControlItemInput,
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
  Separator,
  Sheet,
  Skeleton,
  SheetClose,
  SheetContent,
  SheetHandle,
  SheetTrigger,
  Slider,
  SliderRange,
  SliderThumb,
  SliderThumbIndicator,
  SliderThumbInput,
  SliderTrack,
  SnapScroller,
  SnapScrollerContent,
  Spinner,
  Switch,
  SwitchIndicator,
  SwitchInput,
  Table,
  TableBody,
  TableData,
  TableHead,
  TableHeading,
  TableRow,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
  Text,
  TextArea,
  TextField,
  TextFieldInput,
  TimeField,
  TimeFieldColumn,
  TimeFieldInput,
  TimeFieldOption,
  TimeFieldTrigger,
  Toast,
  ToastClose,
  ToastRegion,
  Toggle,
  ToggleGroup,
  ToggleGroupToggle,
  Token,
  TokenGroup,
  TokenList,
  TokenRemove,
  Toolbar,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemLabel,
  TreeItemTrigger,
  createToastQueue,
  useIndexedSnapScrollerContext,
  useToastContext,
  VisuallyHidden,
  WheelPicker,
  WheelPickerColumn,
  WheelPickerFace,
  WheelPickerOption,
  YearPicker,
} from '@vega-ui/react';
import {
  Bell,
  BoldIcon,
  CalendarIcon,
  Check,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CircleCheckIcon,
  ClockIcon,
  EyeIcon,
  EyeOffIcon,
  FileTextIcon,
  FolderIcon,
  Heart,
  HouseIcon,
  ItalicIcon,
  MicOffIcon,
  MinusIcon,
  PlusIcon,
  Search,
  Star,
  TextAlignCenterIcon,
  TextAlignEndIcon,
  TextAlignStartIcon,
  UnderlineIcon,
  UploadIcon,
  XIcon,
} from '@vega-ui/icons';
import styles from './ComponentPreviews.module.css';

export interface Preview {
  node: ReactNode
}

const MONTHS = ['November 2026', 'December 2026', 'January 2027'];

const ACCENTS = [
  ['#ff3b30', 'Red'],
  ['#ff9500', 'Orange'],
  ['#34c759', 'Green'],
  ['#007aff', 'Blue'],
  ['#af52de', 'Purple'],
] as const;

const CLOSE_STYLE = { flexShrink: 0, '--button-size': '24px', '--button-br-ratio': 0.5 } as CSSProperties;

const STORAGE = [
  { label: 'Photos', value: 24, color: 'var(--color-blue-500)' },
  { label: 'Apps', value: 14, color: 'var(--color-purple-500)' },
  { label: 'System', value: 8, color: 'var(--color-gray-500)' },
];

const IndexedSlide = () => {
  const { index } = useIndexedSnapScrollerContext();

  return <IndexedSnapScrollerContent className={styles.slide}>{MONTHS[index] ?? `Month ${index + 1}`}</IndexedSnapScrollerContent>;
};

const PREVIEW_TOASTS = createToastQueue<string>();

const PreviewToast = () => {
  const { content } = useToastContext<string>();

  return (
    <Toast className={styles.row}>
      <Text textStyle='label' style={{ flex: 1, paddingBlock: 'var(--spacing-2)' }}>{content}</Text>
      <ToastClose asChild><Button size='sm' variant='primary' appearance='ghost'>Undo</Button></ToastClose>
      <ToastClose asChild>
        <Button square size='sm' aria-label='Dismiss' variant='secondary' appearance='ghost' style={CLOSE_STYLE}>
          <Icon size='xs'><XIcon strokeWidth={2.5} /></Icon>
        </Button>
      </ToastClose>
    </Toast>
  );
};

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);

const MINUTES = Array.from({ length: 60 }, (_, minute) => minute);

const CITIES = ['Amsterdam', 'Athens', 'Berlin', 'Lisbon', 'Madrid', 'Prague', 'Vienna'];

const ComboboxPreview = () => {
  const id = useId();
  const [query, setQuery] = useState('');
  const matches = CITIES.filter((city) => city.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className={styles.field}>
      <Label htmlFor={id}>City</Label>
      <Combobox>
        <TextField>
          <ComboboxInput id={id} placeholder='Start typing a city' value={query} onChange={(event) => setQuery(event.target.value)} />
          <ComboboxTrigger square aria-label='Show cities'>
            <ComboboxIcon><ChevronDownIcon /></ComboboxIcon>
          </ComboboxTrigger>
        </TextField>
        <ComboboxListbox aria-label='Cities'>
          {matches.map((city) => <ListboxOption key={city} value={city}>{city}</ListboxOption>)}
        </ComboboxListbox>
      </Combobox>
    </div>
  );
};

const PreviewCheckboxCard = () => {
  const id = useId();

  return (
    <CheckboxCard className={styles.wide}>
      <CheckboxCardContent>
        <CheckboxCardTitle>Daily backups</CheckboxCardTitle>
        <CheckboxCardDescription>Snapshots are kept for 30 days.</CheckboxCardDescription>
      </CheckboxCardContent>
      <CheckboxCardControl>
        <CheckboxCardControlInput name={`${id}-backups`} defaultChecked />
        <CheckboxIndicator>
          <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
          <CheckboxIndeterminateIcon><MinusIcon strokeWidth={4} /></CheckboxIndeterminateIcon>
        </CheckboxIndicator>
      </CheckboxCardControl>
    </CheckboxCard>
  );
};

const PreviewDateField = () => {
  const id = useId();

  return (
    <div className={styles.field}>
      <Label htmlFor={`${id}-due-date`}>Due date</Label>
      <DateField format='dd.MM.yyyy' defaultValue='2026-11-03'>
        <DateFieldInput id={`${id}-due-date`} placeholder='dd.mm.yyyy' />
        <Popover placement='bottom-end'>
          <PopoverTrigger asChild>
            <DateFieldTrigger square aria-label='Choose due date'><Icon><CalendarIcon /></Icon></DateFieldTrigger>
          </PopoverTrigger>
          <PopoverContent>
            <DateFieldCalendar>
              <CalendarHeader>
                <CalendarPrevButton square aria-label='Previous month'><Icon><ChevronLeftIcon /></Icon></CalendarPrevButton>
                <CalendarHeading>
                  <CalendarViewButton view='month'><CalendarMonthLabel /></CalendarViewButton>
                  <CalendarViewButton view='year'><CalendarYearLabel /></CalendarViewButton>
                </CalendarHeading>
                <CalendarNextButton square aria-label='Next month'><Icon><ChevronRightIcon /></Icon></CalendarNextButton>
              </CalendarHeader>
              <CalendarContent>
                <CalendarDays>
                  <CalendarWeekdays>
                    <CalendarWeekday />
                  </CalendarWeekdays>
                  <CalendarDaysScroller>
                    <DayPickerScrollerContent>
                      <DayPickerScrollerLayout>
                        <DayPickerCell />
                      </DayPickerScrollerLayout>
                    </DayPickerScrollerContent>
                  </CalendarDaysScroller>
                </CalendarDays>
                <CalendarMonths>
                  <MonthPickerLayout>
                    <MonthPickerCell />
                  </MonthPickerLayout>
                </CalendarMonths>
                <CalendarYears>
                  <CalendarYearsScroller>
                    <YearPickerScrollerContent>
                      <YearPickerScrollerLayout>
                        <YearPickerCell />
                      </YearPickerScrollerLayout>
                    </YearPickerScrollerContent>
                  </CalendarYearsScroller>
                </CalendarYears>
              </CalendarContent>
            </DateFieldCalendar>
          </PopoverContent>
        </Popover>
      </DateField>
    </div>
  );
};

const PreviewColorSwatchPicker = () => {
  const id = useId();

  return (
    <ColorSwatchPicker name={`${id}-accent`} aria-label='Accent color' defaultValue='#007aff'>
      {ACCENTS.map(([color, label]) => <ColorSwatchPickerItem key={color} value={color} aria-label={label} />)}
    </ColorSwatchPicker>
  );
};

const PreviewColorField = () => {
  const id = useId();

  return (
    <div className={styles.field}>
      <Label htmlFor={`${id}-brand-color`}>Brand color</Label>
      <ColorField defaultValue='#3b82f6'>
        <Popover placement='bottom-start'>
          <PopoverTrigger asChild>
            <ColorFieldTrigger square aria-label='Choose brand color'><ColorSwatch size='xs' /></ColorFieldTrigger>
          </PopoverTrigger>
          <PopoverContent role='dialog' aria-label='Choose brand color'>
            <ColorSwatchPicker name={`${id}-brand-presets`} aria-label='Brand presets' size='sm'>
              {ACCENTS.map(([color, label]) => <ColorSwatchPickerItem key={color} value={color} aria-label={label} />)}
            </ColorSwatchPicker>
          </PopoverContent>
        </Popover>
        <ColorFieldInput id={`${id}-brand-color`} placeholder='#rrggbb' />
      </ColorField>
    </div>
  );
};

const PreviewMonthField = () => {
  const id = useId();

  return (
    <div className={styles.field}>
      <Label htmlFor={`${id}-billing-month`}>Billing month</Label>
      <MonthField format='MM.yyyy' defaultValue='2026-11-01'>
        <MonthFieldInput id={`${id}-billing-month`} placeholder='mm.yyyy' />
        <Popover placement='bottom-end'>
          <PopoverTrigger asChild>
            <MonthFieldTrigger square aria-label='Choose billing month'><Icon><CalendarIcon /></Icon></MonthFieldTrigger>
          </PopoverTrigger>
          <PopoverContent>
            <MonthFieldCalendar aria-label='Choose billing month'>
              <CalendarHeader>
                <CalendarPrevButton square aria-label='Previous year'><Icon><ChevronLeftIcon /></Icon></CalendarPrevButton>
                <CalendarHeading>
                  <CalendarViewButton view='year'><CalendarYearLabel /></CalendarViewButton>
                </CalendarHeading>
                <CalendarNextButton square aria-label='Next year'><Icon><ChevronRightIcon /></Icon></CalendarNextButton>
              </CalendarHeader>
              <CalendarContent>
                <CalendarMonths>
                  <MonthPickerLayout>
                    <MonthPickerCell />
                  </MonthPickerLayout>
                </CalendarMonths>
                <CalendarYears>
                  <CalendarYearsScroller>
                    <YearPickerScrollerContent>
                      <YearPickerScrollerLayout>
                        <YearPickerCell />
                      </YearPickerScrollerLayout>
                    </YearPickerScrollerContent>
                  </CalendarYearsScroller>
                </CalendarYears>
              </CalendarContent>
            </MonthFieldCalendar>
          </PopoverContent>
        </Popover>
      </MonthField>
    </div>
  );
};

const PreviewDateRangeField = () => {
  const id = useId();

  return (
    <div className={styles.field}>
      <Label htmlFor={`${id}-stay`}>Stay</Label>
      <DateRangeField format='dd.MM.yyyy' rangeSeparator=' – ' defaultValue={['2026-07-10', '2026-07-14']}>
        <DateRangeFieldInput id={`${id}-stay`} placeholder='dd.mm.yyyy – dd.mm.yyyy' />
        <Popover placement='bottom-end'>
          <PopoverTrigger asChild>
            <DateRangeFieldTrigger square aria-label='Choose stay dates'><Icon><CalendarIcon /></Icon></DateRangeFieldTrigger>
          </PopoverTrigger>
          <PopoverContent>
            <DateRangeFieldCalendar>
              <CalendarHeader>
                <CalendarPrevButton square aria-label='Previous month'><Icon><ChevronLeftIcon /></Icon></CalendarPrevButton>
                <CalendarHeading>
                  <CalendarViewButton view='month'><CalendarMonthLabel /></CalendarViewButton>
                  <CalendarViewButton view='year'><CalendarYearLabel /></CalendarViewButton>
                </CalendarHeading>
                <CalendarNextButton square aria-label='Next month'><Icon><ChevronRightIcon /></Icon></CalendarNextButton>
              </CalendarHeader>
              <CalendarContent>
                <CalendarDays>
                  <CalendarWeekdays>
                    <CalendarWeekday />
                  </CalendarWeekdays>
                  <CalendarDaysScroller>
                    <DayPickerScrollerContent>
                      <DayPickerScrollerLayout>
                        <DayPickerCell />
                      </DayPickerScrollerLayout>
                    </DayPickerScrollerContent>
                  </CalendarDaysScroller>
                </CalendarDays>
                <CalendarMonths>
                  <MonthPickerLayout>
                    <MonthPickerCell />
                  </MonthPickerLayout>
                </CalendarMonths>
                <CalendarYears>
                  <CalendarYearsScroller>
                    <YearPickerScrollerContent>
                      <YearPickerScrollerLayout>
                        <YearPickerCell />
                      </YearPickerScrollerLayout>
                    </YearPickerScrollerContent>
                  </CalendarYearsScroller>
                </CalendarYears>
              </CalendarContent>
            </DateRangeFieldCalendar>
          </PopoverContent>
        </Popover>
      </DateRangeField>
    </div>
  );
};

const PreviewDateTimeField = () => {
  const id = useId();

  return (
    <div className={styles.field}>
      <Label htmlFor={`${id}-starts-at`}>Starts at</Label>
      <DateTimeField format='dd.MM.yyyy, HH:mm' defaultValue='2026-07-15T18:30'>
        <DateTimeFieldInput id={`${id}-starts-at`} placeholder='dd.mm.yyyy, hh:mm' />
        <Popover placement='bottom-end'>
          <PopoverTrigger asChild>
            <DateTimeFieldTrigger square aria-label='Choose start date'><Icon><CalendarIcon /></Icon></DateTimeFieldTrigger>
          </PopoverTrigger>
          <PopoverContent role='dialog' aria-label='Choose start date'>
            <DateTimeFieldCalendar>
              <CalendarHeader>
                <CalendarPrevButton square aria-label='Previous month'><Icon><ChevronLeftIcon /></Icon></CalendarPrevButton>
                <CalendarHeading>
                  <CalendarViewButton view='month'><CalendarMonthLabel /></CalendarViewButton>
                  <CalendarViewButton view='year'><CalendarYearLabel /></CalendarViewButton>
                </CalendarHeading>
                <CalendarNextButton square aria-label='Next month'><Icon><ChevronRightIcon /></Icon></CalendarNextButton>
              </CalendarHeader>
              <CalendarContent>
                <CalendarDays>
                  <CalendarWeekdays>
                    <CalendarWeekday />
                  </CalendarWeekdays>
                  <CalendarDaysScroller>
                    <DayPickerScrollerContent>
                      <DayPickerScrollerLayout>
                        <DayPickerCell />
                      </DayPickerScrollerLayout>
                    </DayPickerScrollerContent>
                  </CalendarDaysScroller>
                </CalendarDays>
                <CalendarMonths>
                  <MonthPickerLayout>
                    <MonthPickerCell />
                  </MonthPickerLayout>
                </CalendarMonths>
                <CalendarYears>
                  <CalendarYearsScroller>
                    <YearPickerScrollerContent>
                      <YearPickerScrollerLayout>
                        <YearPickerCell />
                      </YearPickerScrollerLayout>
                    </YearPickerScrollerContent>
                  </CalendarYearsScroller>
                </CalendarYears>
              </CalendarContent>
            </DateTimeFieldCalendar>
          </PopoverContent>
        </Popover>
      </DateTimeField>
    </div>
  );
};

const PreviewHelperText = () => {
  const id = useId();

  return (
    <div className={styles.field}>
      <Label htmlFor={`${id}-helper-password`}>Password</Label>
      <TextField>
        <TextFieldInput id={`${id}-helper-password`} type='password' defaultValue='secret' aria-describedby={`${id}-helper-hint`} />
      </TextField>
      <HelperText id={`${id}-helper-hint`}>At least 8 characters.</HelperText>
    </div>
  );
};

const PreviewLabel = () => {
  const id = useId();

  return (
    <div className={styles.field}>
      <Label htmlFor={`${id}-label`}>Work email</Label>
      <TextField><TextFieldInput id={`${id}-label`} type='email' placeholder='maria@northwind.io' /></TextField>
    </div>
  );
};

const PreviewNumberField = () => {
  const id = useId();

  return (
    <div className={styles.field}>
      <Label htmlFor={`${id}-guests`}>Guests</Label>
      <NumberField min={1} max={10} defaultValue={2}>
        <NumberFieldDecrementButton square aria-label='Remove guest'><Icon><MinusIcon /></Icon></NumberFieldDecrementButton>
        <NumberFieldInput id={`${id}-guests`} />
        <NumberFieldIncrementButton square aria-label='Add guest'><Icon><PlusIcon /></Icon></NumberFieldIncrementButton>
      </NumberField>
    </div>
  );
};

const PreviewFileField = () => {
  const id = useId();

  return (
    <div className={styles.field}>
      <Label htmlFor={`${id}-file`}>Resume</Label>
      <FileField accept='.pdf'>
        <TextField>
          <FileFieldTrigger variant='secondary' appearance='ghost'>
            <FileFieldInput id={`${id}-file`} name='resume' />
            Choose file
          </FileFieldTrigger>
          <FileFieldValue placeholder='No file chosen' />
          <FileFieldClear square aria-label='Clear resume'><Icon size='xs'><XIcon /></Icon></FileFieldClear>
        </TextField>
      </FileField>
    </div>
  );
};

const PreviewPasswordField = () => {
  const id = useId();

  return (
    <div className={styles.field}>
      <Label htmlFor={`${id}-password`}>Password</Label>
      <PasswordField>
        <PasswordFieldInput id={`${id}-password`} defaultValue='hunter22' />
        <PasswordFieldToggle square aria-label='Show password'>
          <PasswordFieldShownIcon><EyeIcon /></PasswordFieldShownIcon>
          <PasswordFieldHiddenIcon><EyeOffIcon /></PasswordFieldHiddenIcon>
        </PasswordFieldToggle>
      </PasswordField>
    </div>
  );
};

const PreviewPhoneField = () => {
  const id = useId();

  return (
    <div className={styles.field}>
      <Label htmlFor={`${id}-phone`}>Phone</Label>
      <PhoneField country='US'>
        <PhoneFieldInput id={`${id}-phone`} placeholder='+1 (___) ___-____' />
      </PhoneField>
    </div>
  );
};

const PreviewRadio = () => {
  const id = useId();

  return (
    <div role='radiogroup' aria-label='Billing period' className={styles.list}>
      <label className={styles.row}><Radio name={`${id}-billing`} value='monthly' defaultChecked /><Text textStyle='body'>Monthly</Text></label>
      <label className={styles.row}><Radio name={`${id}-billing`} value='yearly' /><Text textStyle='body'>Yearly</Text></label>
    </div>
  );
};

const PreviewSegmentedControl = () => {
  const id = useId();

  return (
    <SegmentedControl size='sm' name={`${id}-view`} defaultValue='week' aria-label='Calendar view'>
      {['Day', 'Week', 'Month'].map((label) => (
        <SegmentedControlItem key={label} value={label.toLowerCase()}>
          <SegmentedControlItemInput />
          {label}
        </SegmentedControlItem>
      ))}
      <SegmentedControlIndicator />
    </SegmentedControl>
  );
};

const PreviewSelect = () => {
  const id = useId();

  return (
    <div className={styles.field}>
      <Label id={`${id}-framework-label`}>Framework</Label>
      <Select defaultValue='react' className={styles.wide}>
        <SelectCombobox aria-labelledby={`${id}-framework-label`}>
          <SelectValue placeholder='Choose a framework' />
          <SelectIcon><ChevronDownIcon /></SelectIcon>
        </SelectCombobox>
        <SelectListbox>
          <SelectOption value='react'>React</SelectOption>
          <SelectOption value='vue'>Vue</SelectOption>
          <SelectOption value='svelte'>Svelte</SelectOption>
        </SelectListbox>
      </Select>
    </div>
  );
};

const PreviewSwitch = () => {
  const id = useId();

  return (
    <div className={styles.setting}>
      <Text asChild textStyle='body'><label htmlFor={`${id}-notifications`}>Notifications</label></Text>
      <Switch>
        <SwitchInput id={`${id}-notifications`} defaultChecked />
        <SwitchIndicator />
      </Switch>
    </div>
  );
};

const PreviewTextArea = () => {
  const id = useId();

  return (
    <div className={styles.field}>
      <Label htmlFor={`${id}-issue`}>What went wrong?</Label>
      <TextArea id={`${id}-issue`} placeholder='Steps to reproduce, expected and actual result' rows={3} className={styles.wide} />
    </div>
  );
};

const PreviewTextField = () => {
  const id = useId();

  return (
    <div className={styles.field}>
      <Label htmlFor={`${id}-email`}>Email</Label>
      <TextField>
        <TextFieldInput id={`${id}-email`} type='email' placeholder='name@company.com' />
      </TextField>
    </div>
  );
};

const PreviewTimeField = () => {
  const id = useId();

  return (
    <div className={styles.field}>
      <Label htmlFor={`${id}-time`}>Reminder</Label>
      <TimeField defaultValue='09:30'>
        <TimeFieldInput id={`${id}-time`} placeholder='hh:mm' />
        <Popover placement='bottom-end'>
          <PopoverTrigger asChild>
            <TimeFieldTrigger square aria-label='Choose reminder time'><Icon><ClockIcon /></Icon></TimeFieldTrigger>
          </PopoverTrigger>
          <PopoverContent role='dialog' aria-label='Choose reminder time' style={{ padding: 'var(--spacing-6)' }}>
            <WheelPicker aria-label='Reminder time'>
              <TimeFieldColumn unit='hour' aria-label='Hours' autoFocus><TimeFieldOption><WheelPickerFace /></TimeFieldOption></TimeFieldColumn>
              <span aria-hidden='true' style={{ alignSelf: 'center' }}>:</span>
              <TimeFieldColumn unit='minute' aria-label='Minutes'><TimeFieldOption><WheelPickerFace /></TimeFieldOption></TimeFieldColumn>
            </WheelPicker>
          </PopoverContent>
        </Popover>
      </TimeField>
    </div>
  );
};

const PreviewDialog = () => {
  const id = useId();

  return (
    <Dialog>
      <DialogTrigger asChild><Button variant='secondary' appearance='ghost'>Leave workspace</Button></DialogTrigger>
      <DialogContent aria-labelledby={`${id}-dialog-title`} aria-describedby={`${id}-dialog-text`}>
        <div className={styles.header}>
          <Heading id={`${id}-dialog-title`} as='h2' textStyle='title'>Leave Northwind Studio?</Heading>
          <DialogClose asChild>
            <Button square aria-label='Close' variant='secondary' appearance='ghost' style={CLOSE_STYLE}>
              <Icon size='xs'><XIcon strokeWidth={2.5} /></Icon>
            </Button>
          </DialogClose>
        </div>
        <Text id={`${id}-dialog-text`} textStyle='body' className={styles.body}>You will lose access to 14 projects until an admin invites you again.</Text>
      </DialogContent>
    </Dialog>
  );
};

const PreviewDrawer = () => {
  const id = useId();

  return (
    <Drawer position='end'>
      <DrawerTrigger asChild><Button variant='secondary' appearance='ghost'>Team members</Button></DrawerTrigger>
      <DrawerContent aria-labelledby={`${id}-drawer-title`} className={styles.drawer}>
        <div className={styles.header}>
          <Heading id={`${id}-drawer-title`} as='h2' textStyle='title'>Team members</Heading>
          <DrawerClose asChild>
            <Button square aria-label='Close' variant='secondary' appearance='ghost' style={CLOSE_STYLE}>
              <Icon size='xs'><XIcon strokeWidth={2.5} /></Icon>
            </Button>
          </DrawerClose>
        </div>
        <Text textStyle='body' className={styles.body}>Manage roles and pending invitations.</Text>
      </DrawerContent>
    </Drawer>
  );
};

const PreviewPopover = () => {
  const id = useId();

  return (
    <Popover>
      <PopoverTrigger asChild><Button variant='secondary' appearance='ghost'>Storage · 82% used</Button></PopoverTrigger>
      <PopoverContent role='dialog' aria-labelledby={`${id}-popover-title`}>
        <div className={styles.popover}>
          <Heading id={`${id}-popover-title`} as='h2' textStyle='title-lg'>16.4 GB of 20 GB used</Heading>
          <Text textStyle='body-sm' className={styles.secondary}>Old exports are removed after 90 days.</Text>
        </div>
      </PopoverContent>
    </Popover>
  );
};

const PreviewSheet = () => {
  const id = useId();

  return (
    <Sheet>
      <SheetTrigger asChild><Button>Order summary</Button></SheetTrigger>
      <SheetContent aria-labelledby={`${id}-sheet-title`}>
        <SheetHandle aria-label='Resize sheet' />
        <div className={styles.header}>
          <Heading id={`${id}-sheet-title`} as='h2' textStyle='title'>Order summary</Heading>
          <SheetClose asChild>
            <Button square aria-label='Close' variant='secondary' appearance='ghost' style={CLOSE_STYLE}>
              <Icon size='xs'><XIcon strokeWidth={2.5} /></Icon>
            </Button>
          </SheetClose>
        </div>
        <Text textStyle='body' className={styles.secondary}>2 × Flat white, 1 × Almond croissant · $13.40</Text>
      </SheetContent>
    </Sheet>
  );
};

const PreviewMeter = () => {
  const id = useId();

  return (
    <div className={styles.field}>
      <div className={styles.caption}>
        <Text id={`${id}-meter-label`} textStyle='label'>Cloud storage</Text>
        <Text textStyle='body-sm' className={styles.value}>36 of 50 GB</Text>
      </div>
      <Meter value={36} max={50} aria-valuetext='36 GB of 50 GB used' aria-labelledby={`${id}-meter-label`}>
        <MeterTrack />
      </Meter>
    </div>
  );
};

const PreviewMeterStack = () => {
  const id = useId();

  return (
    <div className={styles.field}>
      <div className={styles.caption}>
        <Text id={`${id}-meter-stack-label`} textStyle='label'>Storage</Text>
        <Text textStyle='body-sm' className={styles.value}>46 of 64 GB</Text>
      </div>
      <MeterStack max={64} aria-labelledby={`${id}-meter-stack-label`}>
        {STORAGE.map((item) => (
          <MeterStackSegment
            key={item.label}
            value={item.value}
            aria-label={item.label}
            aria-valuetext={`${item.value} GB`}
            style={{ '--meter-stack-segment-color': item.color } as CSSProperties}
          />
        ))}
      </MeterStack>
    </div>
  );
};

const PreviewProgress = () => {
  const id = useId();

  return (
    <div className={styles.field}>
      <div className={styles.caption}>
        <Text id={`${id}-progress-label`} textStyle='label'>Uploading report.pdf</Text>
        <Text textStyle='body-sm' className={styles.value}>64%</Text>
      </div>
      <Progress value={64} aria-labelledby={`${id}-progress-label`}><ProgressTrack /></Progress>
    </div>
  );
};

const PreviewCard = () => {
  const id = useId();

  return (
    <Card aria-labelledby={`${id}-card-title`} className={styles.card}>
      <Heading id={`${id}-card-title`} as='h2' textStyle='title'>Weekly report</Heading>
      <Text textStyle='body-sm' className={styles.secondary}>Sent every Monday at 9:00 to 4 people.</Text>
    </Card>
  );
};

const TokenGroupPreview = () => {
  const [labels, setLabels] = useState(['Design', 'Research', 'Web']);

  return (
    <TokenGroup aria-label='Labels' size='sm'>
      <TokenList>
        {labels.map((label) => (
          <Token key={label} value={label}>
            {label}
            <TokenRemove aria-label={`Remove ${label}`} onClick={() => setLabels((current) => current.filter((item) => item !== label))}>
              <Icon><XIcon strokeWidth={2.5} /></Icon>
            </TokenRemove>
          </Token>
        ))}
      </TokenList>
    </TokenGroup>
  );
};

export const PREVIEWS: Record<string, Preview> = {
  accordion: {
    node: (
      <Accordion defaultExpanded={['shipping']} className={styles.wide}>
        <AccordionItem value='shipping'>
          <AccordionHeader as='h2'>
            <AccordionTrigger>
              Shipping
              <AccordionIcon><ChevronDownIcon /></AccordionIcon>
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionContent><Text textStyle='body-sm' className={styles.secondary}>Orders ship in 2–5 business days.</Text></AccordionContent>
          <Separator />
        </AccordionItem>
        <AccordionItem value='returns'>
          <AccordionHeader as='h2'>
            <AccordionTrigger>
              Returns
              <AccordionIcon><ChevronDownIcon /></AccordionIcon>
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionContent><Text textStyle='body-sm' className={styles.secondary}>Free returns within 30 days.</Text></AccordionContent>
        </AccordionItem>
      </Accordion>
    ),
  },
  button: {
    node: (
      <div className={styles.row}>
        <Button variant='secondary' appearance='ghost'>Cancel</Button>
        <Button>Save</Button>
      </div>
    ),
  },
  'button-base': { node: <ButtonBase type='button' variant='secondary' appearance='ghost' className={styles.base}>Reset filters</ButtonBase> },
  collapsible: {
    node: (
      <div className={styles.disclosure}>
        <Collapsible defaultOpen>
          <CollapsibleTrigger asChild>
            <Button size='sm' variant='secondary' appearance='ghost' className={styles.start}>Billing details</Button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className={styles.disclosureBody}>
              <Text textStyle='body-sm' className={styles.secondary}>VAT ID, invoice email and legal address.</Text>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>
    ),
  },
  checkbox: {
    node: (
      <div className={styles.list}>
        <Checkbox>
          <CheckboxInput defaultChecked />
          <CheckboxIndicator>
            <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
            <CheckboxIndeterminateIcon><MinusIcon strokeWidth={4} /></CheckboxIndeterminateIcon>
          </CheckboxIndicator>
          <Text textStyle='body'>Product updates</Text>
        </Checkbox>
        <Checkbox>
          <CheckboxInput />
          <CheckboxIndicator>
            <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
            <CheckboxIndeterminateIcon><MinusIcon strokeWidth={4} /></CheckboxIndeterminateIcon>
          </CheckboxIndicator>
          <Text textStyle='body'>Weekly digest</Text>
        </Checkbox>
      </div>
    ),
  },
  'checkbox-card': {
    node: (
      <PreviewCheckboxCard />
    ),
  },
  'date-field': {
    node: (
      <PreviewDateField />
    ),
  },
  'color-swatch': {
    node: (
      <div className={styles.row}>
        {ACCENTS.map(([color, label]) => <ColorSwatch key={color} color={color} role='img' aria-label={label} />)}
      </div>
    ),
  },
  'color-swatch-picker': {
    node: (
      <PreviewColorSwatchPicker />
    ),
  },
  'color-slider': {
    node: (
      <ColorSlider channel='hue' defaultValue='#3b82f6' className={styles.wide}>
        <ColorSliderTrack />
        <SliderThumb>
          <SliderThumbInput aria-label='Hue' />
          <ColorSliderThumb />
        </SliderThumb>
      </ColorSlider>
    ),
  },
  'color-area': {
    node: (
      <ColorArea defaultValue='#3b82f6'>
        <ColorAreaThumb />
        <ColorAreaInput axis='x' aria-label='Saturation' />
        <ColorAreaInput axis='y' aria-label='Brightness' />
      </ColorArea>
    ),
  },
  'color-picker': {
    node: (
      <ColorPicker defaultValue='#3b82f6'>
        <div className={styles.stack}>
          <ColorArea style={{ width: '100%' }}>
            <ColorAreaThumb />
            <ColorAreaInput axis='x' aria-label='Saturation' />
            <ColorAreaInput axis='y' aria-label='Brightness' />
          </ColorArea>
          <ColorSlider channel='hue'>
            <ColorSliderTrack />
            <SliderThumb>
              <SliderThumbInput aria-label='Hue' />
              <ColorSliderThumb />
            </SliderThumb>
          </ColorSlider>
        </div>
      </ColorPicker>
    ),
  },
  'color-field': {
    node: (
      <PreviewColorField />
    ),
  },
  'month-field': {
    node: (
      <PreviewMonthField />
    ),
  },
  'date-range-field': {
    node: (
      <PreviewDateRangeField />
    ),
  },
  'date-time-field': {
    node: (
      <PreviewDateTimeField />
    ),
  },
  fieldset: {
    node: (
      <Fieldset appearance='outlined' className={styles.wide}>
        <FieldsetLegend>Notify me by</FieldsetLegend>
        <div className={styles.list}>
          <Checkbox>
            <CheckboxInput defaultChecked />
            <CheckboxIndicator>
              <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
              <CheckboxIndeterminateIcon><MinusIcon strokeWidth={4} /></CheckboxIndeterminateIcon>
            </CheckboxIndicator>
            <Text textStyle='body'>Email</Text>
          </Checkbox>
          <Checkbox>
            <CheckboxInput />
            <CheckboxIndicator>
              <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
              <CheckboxIndeterminateIcon><MinusIcon strokeWidth={4} /></CheckboxIndeterminateIcon>
            </CheckboxIndicator>
            <Text textStyle='body'>Push notifications</Text>
          </Checkbox>
        </div>
      </Fieldset>
    ),
  },
  'helper-text': {
    node: (
      <PreviewHelperText />
    ),
  },
  label: {
    node: (
      <PreviewLabel />
    ),
  },
  listbox: {
    node: (
      <Listbox aria-label='Delivery method' defaultValue='courier' className={styles.listbox}>
        <ListboxOption value='pickup'>Pickup point</ListboxOption>
        <ListboxOption value='courier'>Courier to the door</ListboxOption>
        <ListboxOption value='locker'>Parcel locker</ListboxOption>
      </Listbox>
    ),
  },
  'number-field': {
    node: (
      <PreviewNumberField />
    ),
  },
  'file-field': {
    node: (
      <PreviewFileField />
    ),
  },
  'file-target': {
    node: (
      <FileTarget className={styles.fileTarget} accept='image/*' multiple>
        <Icon size='lg' className={styles.secondary}><UploadIcon /></Icon>
        <Text textStyle='body-sm' className={styles.secondary}>Drop or paste images here</Text>
        <FileField accept='image/*' multiple>
          <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
            <FileFieldInput name='photos' />
            Browse
          </FileFieldTrigger>
        </FileField>
      </FileTarget>
    ),
  },
  'password-field': {
    node: (
      <PreviewPasswordField />
    ),
  },
  'phone-field': {
    node: (
      <PreviewPhoneField />
    ),
  },
  'pin-field': {
    node: (
      <PinField maxLength={4} defaultValue='42'>
        <PinFieldInput aria-label='Verification code' />
        <PinFieldSlot index={0} />
        <PinFieldSlot index={1} />
        <PinFieldSlot index={2} />
        <PinFieldSlot index={3} />
      </PinField>
    ),
  },
  radio: {
    node: (
      <PreviewRadio />
    ),
  },
  'segmented-control': {
    node: (
      <PreviewSegmentedControl />
    ),
  },
  combobox: { node: <ComboboxPreview /> },
  select: {
    node: (
      <PreviewSelect />
    ),
  },
  slider: {
    node: (
      <Slider defaultValue={40} className={styles.wide}>
        <SliderTrack>
          <SliderRange />
        </SliderTrack>
        <SliderThumb>
          <SliderThumbInput aria-label='Volume' />
          <SliderThumbIndicator />
        </SliderThumb>
      </Slider>
    ),
  },
  switch: {
    node: (
      <PreviewSwitch />
    ),
  },
  'text-area': {
    node: (
      <PreviewTextArea />
    ),
  },
  'text-field': {
    node: (
      <PreviewTextField />
    ),
  },
  'time-field': {
    node: (
      <PreviewTimeField />
    ),
  },
  dialog: {
    node: (
      <PreviewDialog />
    ),
  },
  drawer: {
    node: (
      <PreviewDrawer />
    ),
  },
  popover: {
    node: (
      <PreviewPopover />
    ),
  },
  menu: {
    node: (
      <Menu>
        <MenuTrigger asChild><Button variant='secondary' appearance='ghost'>Edit</Button></MenuTrigger>
        <MenuContent>
          <MenuItem>Undo</MenuItem>
          <MenuItem disabled>Redo</MenuItem>
          <Separator />
          <MenuItem>Copy</MenuItem>
          <MenuItem>Paste</MenuItem>
        </MenuContent>
      </Menu>
    ),
  },
  toolbar: {
    node: (
      <Toolbar aria-label='Formatting'>
        <ToggleGroup multiple size='sm' aria-label='Text style' defaultValue={['bold']}>
          <ToggleGroupToggle value='bold' square aria-label='Bold'><Icon><BoldIcon /></Icon></ToggleGroupToggle>
          <ToggleGroupToggle value='italic' square aria-label='Italic'><Icon><ItalicIcon /></Icon></ToggleGroupToggle>
          <ToggleGroupToggle value='underline' square aria-label='Underline'><Icon><UnderlineIcon /></Icon></ToggleGroupToggle>
        </ToggleGroup>
        <Separator orientation='vertical' />
        <ToggleGroup size='sm' aria-label='Alignment' defaultValue='start'>
          <ToggleGroupToggle value='start' square aria-label='Align start'><Icon><TextAlignStartIcon /></Icon></ToggleGroupToggle>
          <ToggleGroupToggle value='center' square aria-label='Align center'><Icon><TextAlignCenterIcon /></Icon></ToggleGroupToggle>
          <ToggleGroupToggle value='end' square aria-label='Align end'><Icon><TextAlignEndIcon /></Icon></ToggleGroupToggle>
        </ToggleGroup>
      </Toolbar>
    ),
  },
  'toggle': {
    node: (
      <Toggle defaultPressed>
        <Icon size='sm'><MicOffIcon /></Icon>
        Mute
      </Toggle>
    ),
  },
  'wheel-picker': {
    node: (
      <WheelPicker aria-label='Alarm time'>
        <WheelPickerColumn aria-label='Hours' loop defaultValue={7}>
          {HOURS.map((hour) => <WheelPickerOption key={hour} value={hour}><WheelPickerFace>{String(hour).padStart(2, '0')}</WheelPickerFace></WheelPickerOption>)}
        </WheelPickerColumn>
        <WheelPickerColumn aria-label='Minutes' loop defaultValue={30}>
          {MINUTES.map((minute) => <WheelPickerOption key={minute} value={minute}><WheelPickerFace>{String(minute).padStart(2, '0')}</WheelPickerFace></WheelPickerOption>)}
        </WheelPickerColumn>
      </WheelPicker>
    ),
  },
  'toggle-group': {
    node: (
      <ToggleGroup size='sm' aria-label='Alignment' defaultValue='start'>
        <ToggleGroupToggle value='start' square aria-label='Align start'><Icon><TextAlignStartIcon /></Icon></ToggleGroupToggle>
        <ToggleGroupToggle value='center' square aria-label='Align center'><Icon><TextAlignCenterIcon /></Icon></ToggleGroupToggle>
        <ToggleGroupToggle value='end' square aria-label='Align end'><Icon><TextAlignEndIcon /></Icon></ToggleGroupToggle>
      </ToggleGroup>
    ),
  },
  'token-group': { node: <TokenGroupPreview /> },
  'context-menu': {
    node: (
      <ContextMenu>
        <ContextMenuTrigger className={styles.contextArea}>
          <Text textStyle='body-sm' className={styles.secondary}>Right click here</Text>
        </ContextMenuTrigger>
        <MenuContent aria-label='Edit'>
          <MenuItem>Cut</MenuItem>
          <MenuItem>Copy</MenuItem>
          <MenuItem disabled>Paste</MenuItem>
          <Separator />
          <MenuItem>Select all</MenuItem>
        </MenuContent>
      </ContextMenu>
    ),
  },
  sheet: {
    node: (
      <PreviewSheet />
    ),
  },
  tooltip: {
    node: (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button square variant='secondary' appearance='ghost' aria-label='Notifications'><Icon><Bell /></Icon></Button>
        </TooltipTrigger>
        <TooltipContent>
          <Text textStyle='body-sm'>Notifications</Text>
        </TooltipContent>
      </Tooltip>
    ),
  },
  link: { node: <Link href='#'>Billing settings</Link> },
  'page-control': {
    node: (
      <PageControl aria-label='Onboarding pages'>
        <PageControlItem index={0} aria-label='Welcome' />
        <PageControlItem index={1} aria-label='Connect your calendar' />
        <PageControlItem index={2} aria-label='Invite your team' />
        <PageControlItem index={3} aria-label='Start working' />
      </PageControl>
    ),
  },
  breadcrumb: {
    node: (
      <Breadcrumb aria-label='Breadcrumb'>
        <BreadcrumbList>
          <BreadcrumbItem>
            <Tooltip>
              <TooltipTrigger asChild>
                <BreadcrumbLink href='#' aria-label='Home'>
                  <Icon width='1em' height='1em' style={{ verticalAlign: '-0.125em' }}><HouseIcon /></Icon>
                </BreadcrumbLink>
              </TooltipTrigger>
              <TooltipContent><Text textStyle='body-sm'>Home</Text></TooltipContent>
            </Tooltip>
          </BreadcrumbItem>
          <BreadcrumbSeparator><Icon className={styles.directional} width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon></BreadcrumbSeparator>
          <BreadcrumbItem><BreadcrumbLink href='#'>Projects</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator><Icon className={styles.directional} width='0.5em' height='1em'><ChevronRightIcon viewBox='6 0 12 24' /></Icon></BreadcrumbSeparator>
          <BreadcrumbItem><BreadcrumbLink href='#' current>Spring release</BreadcrumbLink></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ),
  },
  pagination: {
    node: (
      <Pagination aria-label='Pagination'>
        <PaginationList>
          {[1, 2, 3, 4].map((page) => (
            <PaginationItem key={page}>
              <PaginationLink asChild current={page === 2}>
                <button type='button'>{page}</button>
              </PaginationLink>
            </PaginationItem>
          ))}
        </PaginationList>
      </Pagination>
    ),
  },
  'snap-scroller': {
    node: (
      <SnapScroller tabIndex={0} aria-label='Dashboard sections' className={styles.scroller}>
        {['Overview', 'Metrics', 'Billing'].map((section, index) => (
          <SnapScrollerContent key={section} index={index} className={styles.slide}>{section}</SnapScrollerContent>
        ))}
      </SnapScroller>
    ),
  },
  'indexed-snap-scroller': {
    node: (
      <IndexedSnapScroller defaultIndex={0} tabIndex={0} aria-label='Months' className={styles.scroller}>
        <IndexedSlide />
      </IndexedSnapScroller>
    ),
  },
  calendar: {
    node: (
      <Calendar locale='en-US' defaultValue='2026-11-03'>
        <CalendarHeader>
          <CalendarPrevButton square aria-label='Previous month'><Icon><ChevronLeftIcon /></Icon></CalendarPrevButton>
          <CalendarHeading>
            <CalendarViewButton view='month'><CalendarMonthLabel /></CalendarViewButton>
            <CalendarViewButton view='year'><CalendarYearLabel /></CalendarViewButton>
          </CalendarHeading>
          <CalendarNextButton square aria-label='Next month'><Icon><ChevronRightIcon /></Icon></CalendarNextButton>
        </CalendarHeader>
        <CalendarContent>
          <CalendarDays>
            <CalendarWeekdays><CalendarWeekday /></CalendarWeekdays>
            <CalendarDaysScroller><DayPickerScrollerContent><DayPickerScrollerLayout><DayPickerCell /></DayPickerScrollerLayout></DayPickerScrollerContent></CalendarDaysScroller>
          </CalendarDays>
          <CalendarMonths><MonthPickerLayout><MonthPickerCell /></MonthPickerLayout></CalendarMonths>
          <CalendarYears><CalendarYearsScroller><YearPickerScrollerContent><YearPickerScrollerLayout><YearPickerCell /></YearPickerScrollerLayout></YearPickerScrollerContent></CalendarYearsScroller></CalendarYears>
        </CalendarContent>
      </Calendar>
    ),
  },
  'day-picker': {
    node: (
      <DayPicker aria-label='November 2026' locale='en-GB' defaultValue='2026-11-03'>
        <DayPickerLayout><DayPickerCell /></DayPickerLayout>
      </DayPicker>
    ),
  },
  'month-picker': {
    node: (
      <MonthPicker aria-label='Month, 2026' locale='en-US' defaultValue='2026-11-01' className={styles.wide}>
        <MonthPickerLayout><MonthPickerCell /></MonthPickerLayout>
      </MonthPicker>
    ),
  },
  'year-picker': {
    node: (
      <YearPicker aria-label='Year' defaultValue='2026-01-01' className={styles.wide}>
        <YearPickerLayout><YearPickerCell /></YearPickerLayout>
      </YearPicker>
    ),
  },
  'grid': {
    node: (
      <Grid aria-label='Release checklist' className={styles.sheet}>
        <GridRowGroup>
          <GridRow row={0}>
            <GridCell col={0}>Design</GridCell>
            <GridCell col={1}>Build</GridCell>
            <GridCell col={2}>Ship</GridCell>
          </GridRow>
          <GridRow row={1}>
            <GridCell col={0}>Done</GridCell>
            <GridCell col={1}>Review</GridCell>
            <GridCell col={2}>Planned</GridCell>
          </GridRow>
        </GridRowGroup>
      </Grid>
    ),
  },
  table: {
    node: (
      <Table style={{ width: '100%' }} className={styles.numbers}>
        <TableHead>
          <TableRow><TableHeading>Plan</TableHeading><TableHeading className={styles.end}>Per month</TableHeading></TableRow>
        </TableHead>
        <TableBody>
          <TableRow><TableData>Starter</TableData><TableData className={styles.end}>$9</TableData></TableRow>
          <TableRow><TableData>Team</TableData><TableData className={styles.end}>$29</TableData></TableRow>
        </TableBody>
      </Table>
    ),
  },
  tabs: {
    node: (
      <Tabs size='sm' defaultValue='overview' className={styles.wide}>
        <TabsList aria-label='Project'>
          <TabsTab value='overview'>Overview</TabsTab>
          <TabsTab value='activity'>Activity</TabsTab>
          <TabsTab value='settings'>Settings</TabsTab>
        </TabsList>
        <TabsPanel value='overview'><Text textStyle='body-sm'>12 of 18 launch tasks done</Text></TabsPanel>
        <TabsPanel value='activity'><Text textStyle='body-sm'>Mira moved a task to review</Text></TabsPanel>
        <TabsPanel value='settings'><Text textStyle='body-sm'>Visible to the workspace</Text></TabsPanel>
      </Tabs>
    ),
  },
  tree: {
    node: (
      <Tree aria-label='Files' size='sm' defaultExpanded={['src']} defaultValue='index' className={styles.wide}>
        <TreeItem value='src'>
          <TreeItemLabel>
            <TreeItemTrigger><Icon width='1em' height='1em'><ChevronRightIcon /></Icon></TreeItemTrigger>
            <Icon size='sm' className={styles.secondary}><FolderIcon /></Icon>
            src
          </TreeItemLabel>
          <TreeGroup>
            <TreeItem value='components'>
              <TreeItemLabel>
                <TreeItemTrigger><Icon width='1em' height='1em'><ChevronRightIcon /></Icon></TreeItemTrigger>
                <Icon size='sm' className={styles.secondary}><FolderIcon /></Icon>
                components
              </TreeItemLabel>
              <TreeGroup>
                <TreeItem value='button'><TreeItemLabel><Icon size='sm' className={styles.secondary}><FileTextIcon /></Icon>Button.tsx</TreeItemLabel></TreeItem>
              </TreeGroup>
            </TreeItem>
            <TreeItem value='index'><TreeItemLabel><Icon size='sm' className={styles.secondary}><FileTextIcon /></Icon>index.ts</TreeItemLabel></TreeItem>
          </TreeGroup>
        </TreeItem>
        <TreeItem value='readme'><TreeItemLabel><Icon size='sm' className={styles.secondary}><FileTextIcon /></Icon>README.md</TreeItemLabel></TreeItem>
      </Tree>
    ),
  },
  alert: {
    node: (
      <Alert textStyle='body-sm' variant='success' appearance='surface' className={styles.wide}>
        <AlertIcon><CircleCheckIcon /></AlertIcon>
        <Text>Changes saved</Text>
      </Alert>
    ),
  },
  toast: {
    node: (
      <>
        <Button variant='secondary' appearance='ghost' onClick={() => PREVIEW_TOASTS.add('Conversation archived', { timeout: 6000 })}>Archive</Button>
        <ToastRegion queue={PREVIEW_TOASTS} aria-label='Notifications'>
          <PreviewToast />
        </ToastRegion>
      </>
    ),
  },
  meter: {
    node: (
      <PreviewMeter />
    ),
  },
  'meter-stack': {
    node: (
      <PreviewMeterStack />
    ),
  },
  progress: {
    node: (
      <PreviewProgress />
    ),
  },
  spinner: { node: <Spinner size={6} aria-label='Loading' /> },
  skeleton: {
    node: (
      <div className={styles.row} aria-busy='true'>
        <Skeleton asChild style={{ '--skeleton-radius': '50%' } as CSSProperties}>
          <Avatar size='md'><AvatarFallback>DW</AvatarFallback></Avatar>
        </Skeleton>
        <div className={styles.lines}>
          <Text textStyle='title-sm'><Skeleton>Dana Whitfield</Skeleton></Text>
          <Text textStyle='body-sm'><Skeleton>Product designer</Skeleton></Text>
        </div>
      </div>
    ),
  },
  attachment: {
    node: (
      <Attachment className={styles.wide}>
        <AttachmentThumbnail><Icon><FileTextIcon /></Icon></AttachmentThumbnail>
        <div className={styles.attachmentText}>
          <Text textStyle='body-sm' className={styles.truncate}>quarterly-report.pdf</Text>
          <Text textStyle='caption' className={styles.secondary}>2.4 MB</Text>
        </div>
        <Button size='sm' square variant='secondary' appearance='ghost' aria-label='Remove quarterly-report.pdf' style={CLOSE_STYLE}>
          <Icon size='xs'><XIcon strokeWidth={2.5} /></Icon>
        </Button>
      </Attachment>
    ),
  },
  avatar: { node: <Avatar size='lg'><AvatarFallback>JD</AvatarFallback></Avatar> },
  'avatar-stack': {
    node: (
      <AvatarStack>
        {['AL', 'BK', 'CM'].map((initials) => <AvatarStackItem key={initials}><AvatarFallback>{initials}</AvatarFallback></AvatarStackItem>)}
      </AvatarStack>
    ),
  },
  badge: {
    node: (
      <div className={styles.row}>
        <Badge variant='success'>Active</Badge>
        <Badge variant='warning' appearance='surface'>Beta</Badge>
      </div>
    ),
  },
  card: {
    node: (
      <PreviewCard />
    ),
  },
  icon: {
    node: (
      <div className={styles.icons}>
        <Icon><Check /></Icon>
        <Icon><Heart /></Icon>
        <Icon><Star /></Icon>
        <Icon><Bell /></Icon>
      </div>
    ),
  },
  separator: {
    node: (
      <div className={styles.field}>
        <Text textStyle='body'>Profile</Text>
        <Separator />
        <Text textStyle='body'>Billing</Text>
        <Separator />
        <Text textStyle='body'>Security</Text>
      </div>
    ),
  },
  code: { node: <Code textStyle='body'>pnpm add @vega-ui/react</Code> },
  kbd: { node: <Text textStyle='body'>Press <Kbd>Esc</Kbd> to close</Text> },
  'kbd-shortcut': { node: <KbdShortcut textStyle='body'><Kbd>Ctrl</Kbd>+<Kbd>K</Kbd></KbdShortcut> },
  heading: { node: <Heading as='h2'>Aa</Heading> },
  text: { node: <Text textStyle='body' className={styles.center}>The quick brown fox jumps over the lazy dog.</Text> },
  option: {
    node: (
      <div role='listbox' aria-label='Issue status' className={styles.options}>
        <Option>Backlog</Option>
        <Option selected>In progress</Option>
        <Option>Done</Option>
      </div>
    ),
  },
  slot: {
    node: (
      <ButtonBase asChild variant='secondary' appearance='ghost' className={styles.base}>
        <a href='#'>Open billing</a>
      </ButtonBase>
    ),
  },
  'visually-hidden': {
    node: (
      <Button square aria-labelledby='visually-hidden-preview' variant='secondary' appearance='ghost'>
        <Icon><Search /></Icon>
        <VisuallyHidden id='visually-hidden-preview'>Search</VisuallyHidden>
      </Button>
    ),
  },
};
