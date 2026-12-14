import {
  Alert,
  AlertContent,
  AlertIcon,
  Avatar,
  AvatarFallback,
  AvatarStack,
  AvatarStackItem,
  Badge,
  Button,
  ButtonBase,
  Card,
  Checkbox,
  CheckboxCard,
  CheckboxCardContent,
  CheckboxCardControl,
  CheckboxCardControlInput,
  CheckboxCardDescription,
  CheckboxCardTitle,
  CheckboxCheckedIcon,
  CheckboxIndicator,
  CheckboxInput,
  Code,
  Fieldset,
  FieldsetLegend,
  Heading,
  HelperText,
  Icon,
  Kbd,
  KbdShortcut,
  Label,
  Link,
  Meter,
  MeterStack,
  MeterStackSegment,
  MeterTrack,
  NumberField,
  NumberFieldDecrementButton,
  NumberFieldIncrementButton,
  NumberFieldInput,
  Option,
  PasswordField,
  PasswordFieldHiddenIcon,
  PasswordFieldInput,
  PasswordFieldShownIcon,
  PasswordFieldToggle,
  Progress,
  ProgressTrack,
  Radio,
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  SegmentedControlItemInput,
  Separator,
  Skeleton,
  Slider,
  SliderRange,
  SliderThumb,
  SliderThumbIndicator,
  SliderThumbInput,
  SliderTrack,
  Spinner,
  Switch,
  SwitchIndicator,
  SwitchInput,
  Text,
  TextArea,
  TextField,
  TextFieldInput,
  Toggle,
  ToggleGroup,
  ToggleGroupToggle,
  VisuallyHidden,
} from '@vega-ui/react'
import { Glyph } from '../glyph.tsx'
import { range, type Scenarios } from '../scenario.ts'

const VIEWS = ['Day', 'Week', 'Month']
const PEOPLE = ['AK', 'BC', 'LA', 'MO', 'NP']

export const scenarios: Scenarios = {
  button: {
    vega: (count) => range(count).map((index) => <Button key={index}>{`Save ${index}`}</Button>),
    native: (count) => range(count).map((index) => <button key={index} type='button'>{`Save ${index}`}</button>),
  },
  buttonBase: {
    vega: (count) => range(count).map((index) => <ButtonBase key={index}>{`Save ${index}`}</ButtonBase>),
    native: (count) => range(count).map((index) => <button key={index} type='button'>{`Save ${index}`}</button>),
  },
  textField: {
    vega: (count) => range(count).map((index) => <TextField key={index}><TextFieldInput aria-label={`Field ${index}`} /></TextField>),
    native: (count) => range(count).map((index) => <input key={index} aria-label={`Field ${index}`} />),
  },
  textArea: {
    vega: (count) => range(count).map((index) => <TextArea key={index} aria-label={`Notes ${index}`} />),
    native: (count) => range(count).map((index) => <textarea key={index} aria-label={`Notes ${index}`} />),
  },
  checkbox: {
    vega: (count) => range(count).map((index) => (
      <Checkbox key={index}>
        <CheckboxInput aria-label={`Checkbox ${index}`} />
        <CheckboxIndicator><CheckboxCheckedIcon><Glyph /></CheckboxCheckedIcon></CheckboxIndicator>
      </Checkbox>
    )),
    native: (count) => range(count).map((index) => <input key={index} type='checkbox' aria-label={`Checkbox ${index}`} />),
  },
  checkboxCard: {
    vega: (count) => range(count).map((index) => (
      <CheckboxCard key={index}>
        <CheckboxCardContent>
          <CheckboxCardTitle>{`Project ${index}`}</CheckboxCardTitle>
          <CheckboxCardDescription>Share updates with the team</CheckboxCardDescription>
        </CheckboxCardContent>
        <CheckboxCardControl>
          <CheckboxCardControlInput />
          <CheckboxIndicator><CheckboxCheckedIcon><Glyph /></CheckboxCheckedIcon></CheckboxIndicator>
        </CheckboxCardControl>
      </CheckboxCard>
    )),
    native: (count) => range(count).map((index) => (
      <label key={index}>
        <span>
          <strong>{`Project ${index}`}</strong>
          <span>Share updates with the team</span>
        </span>
        <input type='checkbox' />
      </label>
    )),
  },
  switch: {
    vega: (count) => range(count).map((index) => <Switch key={index}><SwitchInput aria-label={`Switch ${index}`} /><SwitchIndicator /></Switch>),
    native: (count) => range(count).map((index) => <input key={index} type='checkbox' role='switch' aria-label={`Switch ${index}`} />),
  },
  radio: {
    vega: (count) => range(count).map((index) => <Radio key={index} name='radio' value={String(index)} aria-label={`Radio ${index}`} />),
    native: (count) => range(count).map((index) => <input key={index} type='radio' name='radio' value={String(index)} aria-label={`Radio ${index}`} />),
  },
  toggle: {
    vega: (count) => range(count).map((index) => <Toggle key={index}>{`Bold ${index}`}</Toggle>),
    native: (count) => range(count).map((index) => <button key={index} type='button' aria-pressed='false'>{`Bold ${index}`}</button>),
  },
  toggleGroup: {
    vega: (count) => range(count).map((index) => (
      <ToggleGroup key={index} aria-label={`View ${index}`} defaultValue='Week'>
        {VIEWS.map((view) => <ToggleGroupToggle key={view} value={view}>{view}</ToggleGroupToggle>)}
      </ToggleGroup>
    )),
    native: (count) => range(count).map((index) => (
      <div key={index} role='group' aria-label={`View ${index}`}>
        {VIEWS.map((view) => <button key={view} type='button' aria-pressed={view === 'Week'}>{view}</button>)}
      </div>
    )),
  },
  segmentedControl: {
    vega: (count) => range(count).map((index) => (
      <SegmentedControl key={index} name={`view-${index}`} aria-label={`View ${index}`} defaultValue='Week'>
        {VIEWS.map((view) => <SegmentedControlItem key={view} value={view}><SegmentedControlItemInput />{view}</SegmentedControlItem>)}
        <SegmentedControlIndicator />
      </SegmentedControl>
    )),
    native: (count) => range(count).map((index) => (
      <div key={index} role='radiogroup' aria-label={`View ${index}`}>
        {VIEWS.map((view) => <label key={view}><input type='radio' name={`view-${index}`} value={view} defaultChecked={view === 'Week'} />{view}</label>)}
      </div>
    )),
  },
  slider: {
    vega: (count) => range(count).map((index) => (
      <Slider key={index} defaultValue={20} style={{ width: 240 }}>
        <SliderTrack><SliderRange /></SliderTrack>
        <SliderThumb>
          <SliderThumbInput aria-label={`Slider ${index}`} />
          <SliderThumbIndicator />
        </SliderThumb>
      </Slider>
    )),
    native: (count) => range(count).map((index) => <input key={index} type='range' defaultValue={20} style={{ width: 240, display: 'block' }} aria-label={`Slider ${index}`} />),
  },
  numberField: {
    vega: (count) => range(count).map((index) => (
      <NumberField key={index}>
        <NumberFieldDecrementButton square aria-label='Decrease'><Glyph /></NumberFieldDecrementButton>
        <NumberFieldInput aria-label={`Quantity ${index}`} placeholder='0' />
        <NumberFieldIncrementButton square aria-label='Increase'><Glyph /></NumberFieldIncrementButton>
      </NumberField>
    )),
    native: (count) => range(count).map((index) => <input key={index} type='number' aria-label={`Quantity ${index}`} placeholder='0' />),
  },
  passwordField: {
    vega: (count) => range(count).map((index) => (
      <PasswordField key={index}>
        <PasswordFieldInput aria-label={`Password ${index}`} autoComplete='off' />
        <PasswordFieldToggle square aria-label='Show password'>
          <PasswordFieldShownIcon><Glyph /></PasswordFieldShownIcon>
          <PasswordFieldHiddenIcon><Glyph /></PasswordFieldHiddenIcon>
        </PasswordFieldToggle>
      </PasswordField>
    )),
    native: (count) => range(count).map((index) => <input key={index} type='password' aria-label={`Password ${index}`} autoComplete='off' />),
  },
  avatar: {
    vega: (count) => range(count).map((index) => <Avatar key={index}><AvatarFallback>{PEOPLE[index % PEOPLE.length]}</AvatarFallback></Avatar>),
    native: (count) => range(count).map((index) => <span key={index}>{PEOPLE[index % PEOPLE.length]}</span>),
  },
  avatarStack: {
    vega: (count) => range(count).map((index) => (
      <AvatarStack key={index}>
        {PEOPLE.map((person) => <AvatarStackItem key={person}><AvatarFallback>{person}</AvatarFallback></AvatarStackItem>)}
      </AvatarStack>
    )),
    native: (count) => range(count).map((index) => (
      <div key={index}>
        {PEOPLE.map((person) => <span key={person}>{person}</span>)}
      </div>
    )),
  },
  skeleton: {
    vega: (count) => range(count).map((index) => <Skeleton key={index} loading style={{ display: 'block', width: 160, height: 16 }} />),
    native: (count) => range(count).map((index) => <span key={index} style={{ display: 'block', width: 160, height: 16 }} />),
  },
  spinner: {
    vega: (count) => range(count).map((index) => <Spinner key={index} aria-label={`Loading ${index}`} />),
    native: (count) => range(count).map((index) => <progress key={index} aria-label={`Loading ${index}`} />),
  },
  progress: {
    vega: (count) => range(count).map((index) => <Progress key={index} aria-label={`Upload ${index}`} value={50} max={100} style={{ width: 250 }}><ProgressTrack /></Progress>),
    native: (count) => range(count).map((index) => <progress key={index} aria-label={`Upload ${index}`} value={50} max={100} style={{ width: 250, display: 'block' }} />),
  },
  meter: {
    vega: (count) => range(count).map((index) => <Meter key={index} aria-label={`Storage ${index}`} value={25} min={0} max={100} style={{ width: 250 }}><MeterTrack /></Meter>),
    native: (count) => range(count).map((index) => <meter key={index} aria-label={`Storage ${index}`} value={25} min={0} max={100} style={{ width: 250, display: 'block' }} />),
  },
  meterStack: {
    vega: (count) => range(count).map((index) => (
      <MeterStack key={index} style={{ width: 250 }}>
        <MeterStackSegment aria-label='Photos' value={0.2} />
        <MeterStackSegment aria-label='Documents' value={0.3} />
        <MeterStackSegment aria-label='Other' value={0.1} />
      </MeterStack>
    )),
    native: (count) => range(count).map((index) => (
      <div key={index} style={{ display: 'flex', width: 250 }}>
        <meter aria-label='Photos' value={0.2} style={{ flex: 2 }} />
        <meter aria-label='Documents' value={0.3} style={{ flex: 3 }} />
        <meter aria-label='Other' value={0.1} style={{ flex: 1 }} />
      </div>
    )),
  },
  badge: {
    vega: (count) => range(count).map((index) => <Badge key={index}>{`Draft ${index}`}</Badge>),
    native: (count) => range(count).map((index) => <span key={index}>{`Draft ${index}`}</span>),
  },
  separator: {
    vega: (count) => range(count).map((index) => <Separator key={index} />),
    native: (count) => range(count).map((index) => <hr key={index} />),
  },
  link: {
    vega: (count) => range(count).map((index) => <Link key={index} href={`#project-${index}`}>{`Project ${index}`}</Link>),
    native: (count) => range(count).map((index) => <a key={index} href={`#project-${index}`}>{`Project ${index}`}</a>),
  },
  kbd: {
    vega: (count) => range(count).map((index) => <Kbd key={index}>Esc</Kbd>),
    native: (count) => range(count).map((index) => <kbd key={index}>Esc</kbd>),
  },
  kbdShortcut: {
    vega: (count) => range(count).map((index) => <KbdShortcut key={index}><Kbd>Shift</Kbd><Kbd>N</Kbd></KbdShortcut>),
    native: (count) => range(count).map((index) => <kbd key={index}><kbd>Shift</kbd><kbd>N</kbd></kbd>),
  },
  code: {
    vega: (count) => range(count).map((index) => <Code key={index}>pnpm install</Code>),
    native: (count) => range(count).map((index) => <code key={index}>pnpm install</code>),
  },
  label: {
    vega: (count) => range(count).map((index) => <Label key={index}>{`Name ${index}`}</Label>),
    native: (count) => range(count).map((index) => <label key={index}>{`Name ${index}`}</label>),
  },
  helperText: {
    vega: (count) => range(count).map((index) => <HelperText key={index}>Required</HelperText>),
    native: (count) => range(count).map((index) => <span key={index}>Required</span>),
  },
  fieldset: {
    vega: (count) => range(count).map((index) => (
      <Fieldset key={index}>
        <FieldsetLegend>{`Settings ${index}`}</FieldsetLegend>
        <TextField><TextFieldInput aria-label={`Name ${index}`} /></TextField>
      </Fieldset>
    )),
    native: (count) => range(count).map((index) => (
      <fieldset key={index}>
        <legend>{`Settings ${index}`}</legend>
        <input aria-label={`Name ${index}`} />
      </fieldset>
    )),
  },
  alert: {
    vega: (count) => range(count).map((index) => (
      <Alert key={index}>
        <AlertIcon><Glyph /></AlertIcon>
        <AlertContent>
          <Text>Changes saved</Text>
          <Text textStyle='body-sm'>{`Project ${index} is up to date`}</Text>
        </AlertContent>
      </Alert>
    )),
    native: (count) => range(count).map((index) => (
      <div key={index}>
        <Glyph />
        <div>
          <p>Changes saved</p>
          <p>{`Project ${index} is up to date`}</p>
        </div>
      </div>
    )),
  },
  card: {
    vega: (count) => range(count).map((index) => <Card key={index}><Text>{`Project ${index}`}</Text></Card>),
    native: (count) => range(count).map((index) => <div key={index}><span>{`Project ${index}`}</span></div>),
  },
  heading: {
    vega: (count) => range(count).map((index) => <Heading key={index} as='h2'>{`Section ${index}`}</Heading>),
    native: (count) => range(count).map((index) => <h2 key={index}>{`Section ${index}`}</h2>),
  },
  text: {
    vega: (count) => range(count).map((index) => <Text key={index}>{`Project ${index} settings`}</Text>),
    native: (count) => range(count).map((index) => <span key={index}>{`Project ${index} settings`}</span>),
  },
  icon: {
    vega: (count) => range(count).map((index) => <Icon key={index}><svg viewBox='0 0 24 24' fill='none'><path d='M5 12l5 5L20 7' /></svg></Icon>),
    native: (count) => range(count).map((index) => <Glyph key={index} />),
  },
  visuallyHidden: {
    vega: (count) => range(count).map((index) => <VisuallyHidden key={index}>{`Hint ${index}`}</VisuallyHidden>),
    native: (count) => range(count).map((index) => <span key={index} style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}>{`Hint ${index}`}</span>),
  },
  option: {
    vega: (count) => <div role='listbox' aria-label='Options'>{range(count).map((index) => <Option key={index}>{`Option ${index + 1}`}</Option>)}</div>,
    native: (count) => <div role='listbox' aria-label='Options'>{range(count).map((index) => <div key={index} role='option' aria-selected='false'>{`Option ${index + 1}`}</div>)}</div>,
  },
}
