'use client';

import { useId, useState } from 'react';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  Button,
  Card,
  Checkbox,
  CheckboxCheckedIcon,
  CheckboxIndicator,
  CheckboxInput,
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  Heading,
  Icon,
  Label,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Pagination,
  PaginationItem,
  PaginationLink,
  PaginationList,
  Progress,
  ProgressTrack,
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
  Slider,
  SliderRange,
  SliderThumb,
  SliderThumbIndicator,
  SliderThumbInput,
  SliderTrack,
  Switch,
  SwitchIndicator,
  SwitchInput,
  Text,
  Toast,
  ToastClose,
  ToastRegion,
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemLabel,
  TreeItemTrigger,
  createToastQueue,
  useToastContext,
} from '@vega-ui/react';
import { CheckIcon, ChevronDownIcon, ChevronRightIcon, EllipsisIcon, HouseIcon, XIcon } from '@vega-ui/icons';
import { ReleaseSpoken } from './ReleaseSpoken';
import styles from './ReleaseScenes.module.css';

const COLORS = [
  { value: 'accent', label: 'Accent', color: '#3b82f6' },
  { value: 'success', label: 'Success', color: '#34c759' },
  { value: 'warning', label: 'Warning', color: '#ff9500' },
  { value: 'danger', label: 'Danger', color: '#ff3b30' },
];
const SAVED = createToastQueue<string>();

const SavedToast = () => {
  const { content } = useToastContext<string>();

  return (
    <Toast className={styles.toast}>
      <Text textStyle='label' className={styles.grow}>{content}</Text>
      <ToastClose asChild>
        <Button square size='sm' aria-label='Dismiss' variant='secondary' appearance='ghost' className={styles.close}>
          <Icon size='xs'><XIcon strokeWidth={2.5} /></Icon>
        </Button>
      </ToastClose>
    </Toast>
  );
};

export const ThemeScene = () => {
  const id = useId();
  const [token, setToken] = useState('accent');
  const [colors, setColors] = useState(Object.fromEntries(COLORS.map((entry) => [entry.value, entry.color])));

  return (
    <Card aria-labelledby={`${id}-title`} className={styles.card}>
      <div className={styles.head}>
        <Heading id={`${id}-title`} as='h3' textStyle='title-sm'>Theme</Heading>
        <Menu>
          <MenuTrigger asChild>
            <Button square size='sm' variant='secondary' appearance='ghost' aria-label='Theme actions'>
              <Icon size='sm'><EllipsisIcon /></Icon>
            </Button>
          </MenuTrigger>
          <MenuContent>
            <MenuItem>Duplicate</MenuItem>
            <MenuItem>Rename</MenuItem>
            <MenuItem>Export</MenuItem>
            <Separator />
            <MenuItem onClick={() => setColors(Object.fromEntries(COLORS.map((entry) => [entry.value, entry.color])))}>Reset colors</MenuItem>
          </MenuContent>
        </Menu>
      </div>
      <div className={styles.editor}>
        <Tree
          aria-label='Colors'
          size='sm'
          defaultExpanded={['colors']}
          value={token}
          onChangeValue={(value) => {
            if (value && value in colors) setToken(value);
          }}
          className={styles.tokens}
        >
          <TreeItem value='colors'>
            <TreeItemLabel>
              <TreeItemTrigger><Icon width='1em' height='1em'><ChevronRightIcon /></Icon></TreeItemTrigger>
              Colors
            </TreeItemLabel>
            <TreeGroup>
              {COLORS.map((entry) => (
                <TreeItem key={entry.value} value={entry.value}>
                  <TreeItemLabel>
                    <ColorSwatch color={colors[entry.value]} className={styles.swatch} />
                    {entry.label}
                  </TreeItemLabel>
                </TreeItem>
              ))}
            </TreeGroup>
          </TreeItem>
        </Tree>
        <ColorPicker value={colors[token]} onChangeValue={(color) => setColors({ ...colors, [token]: color })}>
          <div className={styles.picker}>
            <ColorArea className={styles.area}>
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
      </div>
      <div className={styles.foot}>
        <Button size='sm' onClick={() => SAVED.add('Theme saved', { timeout: 4000 })}>Save</Button>
      </div>
      <ToastRegion queue={SAVED} aria-label='Notifications'>
        <SavedToast />
      </ToastRegion>
    </Card>
  );
};

export const AccessScene = () => {
  const id = useId();

  return (
    <ReleaseSpoken>
      <Card aria-labelledby={`${id}-title`} className={styles.card}>
        <Heading id={`${id}-title`} as='h3' textStyle='title-sm'>Sync</Heading>
        <div className={styles.row}>
          <Label htmlFor={`${id}-sync`}>Sync over cellular</Label>
          <Switch>
            <SwitchInput id={`${id}-sync`} defaultChecked />
            <SwitchIndicator />
          </Switch>
        </div>
        <div className={styles.field}>
          <Label htmlFor={`${id}-limit`}>Monthly limit</Label>
          <Slider defaultValue={40}>
            <SliderTrack><SliderRange /></SliderTrack>
            <SliderThumb>
              <SliderThumbInput id={`${id}-limit`} />
              <SliderThumbIndicator />
            </SliderThumb>
          </Slider>
        </div>
        <div className={styles.field}>
          <Text id={`${id}-progress`} textStyle='label'>Syncing photos</Text>
          <Progress value={64} aria-labelledby={`${id}-progress`}><ProgressTrack /></Progress>
        </div>
      </Card>
    </ReleaseSpoken>
  );
};

export const DirectionScene = () => {
  const id = useId();
  const [page, setPage] = useState(2);

  return (
    <Card dir='rtl' aria-labelledby={`${id}-title`} className={styles.card}>
      <Breadcrumb aria-label='Breadcrumb'>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href='#' aria-label='Home'><Icon width='1em' height='1em' className={styles.icon}><HouseIcon /></Icon></BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator><Icon width='0.5em' height='1em' className={styles.mirrored}><ChevronRightIcon viewBox='6 0 12 24' /></Icon></BreadcrumbSeparator>
          <BreadcrumbItem><BreadcrumbLink href='#'>Projects</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator><Icon width='0.5em' height='1em' className={styles.mirrored}><ChevronRightIcon viewBox='6 0 12 24' /></Icon></BreadcrumbSeparator>
          <BreadcrumbItem><BreadcrumbLink href='#' current>Spring release</BreadcrumbLink></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Heading id={`${id}-title`} as='h3' textStyle='title-sm'>Spring release</Heading>
      <div className={styles.row}>
        <Label htmlFor={`${id}-notify`}>Notify the team</Label>
        <Switch>
          <SwitchInput id={`${id}-notify`} defaultChecked />
          <SwitchIndicator />
        </Switch>
      </div>
      <div className={styles.field}>
        <Label htmlFor={`${id}-share`}>Rollout</Label>
        <Slider defaultValue={60}>
          <SliderTrack><SliderRange /></SliderTrack>
          <SliderThumb>
            <SliderThumbInput id={`${id}-share`} />
            <SliderThumbIndicator />
          </SliderThumb>
        </Slider>
      </div>
      <Pagination aria-label='Pagination'>
        <PaginationList>
          {[1, 2, 3, 4].map((entry) => (
            <PaginationItem key={entry}>
              <PaginationLink asChild current={entry === page}>
                <button type='button' onClick={() => setPage(entry)}>{entry}</button>
              </PaginationLink>
            </PaginationItem>
          ))}
        </PaginationList>
      </Pagination>
    </Card>
  );
};

export const LookScene = () => {
  const id = useId();

  return (
    <Card aria-labelledby={`${id}-title`} className={styles.card}>
      <div className={styles.head}>
        <Heading id={`${id}-title`} as='h3' textStyle='title-sm'>Calendar</Heading>
        <SegmentedControl size='sm' name={`${id}-view`} defaultValue='week' aria-label='View'>
          {['Day', 'Week', 'Month'].map((label) => (
            <SegmentedControlItem key={label} value={label.toLowerCase()}>
              <SegmentedControlItemInput />
              {label}
            </SegmentedControlItem>
          ))}
          <SegmentedControlIndicator />
        </SegmentedControl>
      </div>
      <div className={styles.row}>
        <Label id={`${id}-start`}>Week starts on</Label>
        <Select size='sm' defaultValue='monday'>
          <SelectCombobox aria-labelledby={`${id}-start`}>
            <SelectValue />
            <SelectIcon><ChevronDownIcon /></SelectIcon>
          </SelectCombobox>
          <SelectListbox>
            <SelectOption value='monday'>Monday</SelectOption>
            <SelectOption value='sunday'>Sunday</SelectOption>
            <SelectOption value='saturday'>Saturday</SelectOption>
          </SelectListbox>
        </Select>
      </div>
      <div className={styles.row}>
        <Label htmlFor={`${id}-weeks`}>Week numbers</Label>
        <Switch>
          <SwitchInput id={`${id}-weeks`} defaultChecked />
          <SwitchIndicator />
        </Switch>
      </div>
      <div className={styles.list}>
        {['Holidays', 'Birthdays'].map((label, index) => (
          <Checkbox key={label}>
            <CheckboxInput defaultChecked={index === 0} />
            <CheckboxIndicator>
              <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
            </CheckboxIndicator>
            <Text textStyle='body'>{label}</Text>
          </Checkbox>
        ))}
      </div>
      <div className={styles.foot}>
        <Button size='sm' variant='secondary' appearance='ghost'>Cancel</Button>
        <Button size='sm'>Save</Button>
      </div>
    </Card>
  );
};
