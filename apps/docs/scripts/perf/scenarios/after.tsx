import type { ReactNode } from 'react';
import { composeStories } from '@storybook/react';
import { Accordion, AccordionContent, AccordionHeader, AccordionIcon, AccordionItem, AccordionTrigger } from '@lib/Accordion';
import { Button } from '@lib/Button';
import { Checkbox, CheckboxCheckedIcon, CheckboxIndicator, CheckboxInput } from '@lib/Checkbox';
import { Grid, GridCell, GridRow, GridRowGroup } from '@lib/Grid';
import { Dialog, DialogContent, DialogTrigger } from '@lib/Dialog';
import { Drawer, DrawerContent, DrawerTrigger } from '@lib/Drawer';
import { Popover, PopoverContent, PopoverTrigger } from '@lib/Popover';
import { Radio } from '@lib/Radio';
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem, SegmentedControlItemInput } from '@lib/SegmentedControl';
import { Select, SelectCombobox, SelectIcon, SelectListbox, SelectOption, SelectValue } from '@lib/Select';
import { Slider, SliderRange, SliderThumb, SliderThumbIndicator, SliderThumbInput, SliderTrack } from '@lib/Slider';
import { Switch, SwitchIndicator, SwitchInput } from '@lib/Switch';
import { Text } from '@lib/Text';
import { TextField, TextFieldInput } from '@lib/TextField';
import { Tooltip, TooltipContent, TooltipTrigger } from '@lib/Tooltip';
import * as calendarStories from '@lib/Calendar/Calendar.stories';
import * as dayPickerStories from '@lib/DayPicker/DayPicker.stories';
import * as monthPickerStories from '@lib/MonthPicker/MonthPicker.stories';
import * as dateFieldStories from '@lib/DateField/DateField.stories';
import * as timeFieldStories from '@lib/TimeField/TimeField.stories';
import * as numberFieldStories from '@lib/NumberField/NumberField.stories';
import * as pinFieldStories from '@lib/PinField/PinField.stories';
import * as phoneFieldStories from '@lib/PhoneField/PhoneField.stories';
import { CELLS, COLUMNS, FIELDS, Glyph, ITEMS, OPTIONS, paragraphs, range, SLIDERS } from './shared';

const { Playground: CalendarStory } = composeStories(calendarStories);
const { Playground: DayPickerStory } = composeStories(dayPickerStories);
const { Playground: MonthPickerStory } = composeStories(monthPickerStories);
const { Playground: DateFieldStory } = composeStories(dateFieldStories);
const { Playground: TimeFieldStory } = composeStories(timeFieldStories);
const { Playground: NumberFieldStory } = composeStories(numberFieldStories);
const { Playground: PinFieldStory } = composeStories(pinFieldStories);
const { Playground: PhoneFieldStory } = composeStories(phoneFieldStories);

const grid = () => (
  <Grid aria-label='Grid' selection='multiple' defaultActive='0:0'>
    <GridRowGroup>
      {range(CELLS / COLUMNS).map((row) => (
        <GridRow key={row} row={row}>
          {range(COLUMNS).map((col) => (
            <GridCell key={col} col={col} style={{ width: 42, height: 32 }}>{col + 1}</GridCell>
          ))}
        </GridRow>
      ))}
    </GridRowGroup>
  </Grid>
);

const select = () => (
  <Select defaultValue=''>
    <SelectCombobox aria-label='Option'>
      <SelectValue placeholder='Choose an option' />
      <SelectIcon><Glyph /></SelectIcon>
    </SelectCombobox>
    <SelectListbox>
      {range(OPTIONS).map((index) => <SelectOption key={index} value={`option-${index}`}>{`Option ${index + 1}`}</SelectOption>)}
    </SelectListbox>
  </Select>
);

const accordion = () => (
  <Accordion multiple>
    {range(ITEMS).map((index) => (
      <AccordionItem key={index} value={String(index)}>
        <AccordionHeader>
          <AccordionTrigger>
            {`Section ${index + 1}`}
            <AccordionIcon><Glyph /></AccordionIcon>
          </AccordionTrigger>
        </AccordionHeader>
        <AccordionContent>
          <Text>{paragraphs[index]}</Text>
        </AccordionContent>
      </AccordionItem>
    ))}
  </Accordion>
);

const checkboxes = () => range(FIELDS).map((index) => (
  <Checkbox key={index}>
    <CheckboxInput aria-label={`Checkbox ${index + 1}`} />
    <CheckboxIndicator>
      <CheckboxCheckedIcon><Glyph /></CheckboxCheckedIcon>
    </CheckboxIndicator>
  </Checkbox>
));

const switches = () => range(FIELDS).map((index) => (
  <Switch key={index}>
    <SwitchInput aria-label={`Switch ${index + 1}`} />
    <SwitchIndicator />
  </Switch>
));

const radios = () => range(FIELDS).map((index) => <Radio key={index} name='radio' value={String(index)} aria-label={`Radio ${index + 1}`} />);

const textFields = () => range(FIELDS).map((index) => (
  <TextField key={index}>
    <TextFieldInput aria-label={`Field ${index + 1}`} />
  </TextField>
));

const sliders = () => range(SLIDERS).map((index) => (
  <Slider key={index} defaultValue={20} style={{ width: 240 }}>
    <SliderTrack>
      <SliderRange />
    </SliderTrack>
    <SliderThumb>
      <SliderThumbInput aria-label={`Slider ${index + 1}`} />
      <SliderThumbIndicator />
    </SliderThumb>
  </Slider>
));

const segmentedControls = () => range(ITEMS).map((index) => (
  <SegmentedControl key={index} name={`segmented-${index}`} aria-label={`Segmented ${index + 1}`} defaultValue='1'>
    {['1', '2', '3'].map((value) => (
      <SegmentedControlItem key={value} value={value}>
        <SegmentedControlItemInput />
        {`Item ${value}`}
      </SegmentedControlItem>
    ))}
    <SegmentedControlIndicator />
  </SegmentedControl>
));

const content = paragraphs.map((text) => <Text key={text} asChild><p>{text}</p></Text>);

const dialog = () => (
  <Dialog>
    <DialogTrigger asChild><Button>Open</Button></DialogTrigger>
    <DialogContent aria-label='Dialog'>{content}</DialogContent>
  </Dialog>
);

const drawer = () => (
  <Drawer>
    <DrawerTrigger asChild><Button>Open</Button></DrawerTrigger>
    <DrawerContent aria-label='Drawer'>{content}</DrawerContent>
  </Drawer>
);

const popover = () => (
  <Popover>
    <PopoverTrigger asChild><Button>Open</Button></PopoverTrigger>
    <PopoverContent>{content}</PopoverContent>
  </Popover>
);

const tooltip = () => (
  <Tooltip>
    <TooltipTrigger asChild><Button>Save</Button></TooltipTrigger>
    <TooltipContent><Text>Saves the draft</Text></TooltipContent>
  </Tooltip>
);

export const renders: Record<string, () => ReactNode> = {
  'grid-mount': grid,
  'grid-arrow': grid,
  'grid-click': grid,
  'select-mount': select,
  'select-open': select,
  'select-arrow': select,
  'select-choose': select,
  'accordion-mount': accordion,
  'accordion-toggle': accordion,
  'checkbox-mount': checkboxes,
  'checkbox-toggle': checkboxes,
  'switch-mount': switches,
  'switch-toggle': switches,
  'radio-mount': radios,
  'radio-check': radios,
  'text-field-mount': textFields,
  'text-field-type': textFields,
  'slider-mount': sliders,
  'slider-arrow': sliders,
  'segmented-control-click': segmentedControls,
  'dialog-open': dialog,
  'drawer-open': drawer,
  'popover-open': popover,
  'tooltip-open': tooltip,
  'calendar-mount': () => <CalendarStory />,
  'calendar-arrow': () => <CalendarStory />,
  'day-picker-arrow': () => <DayPickerStory />,
  'month-picker-arrow': () => <MonthPickerStory />,
  'date-field-type': () => <DateFieldStory />,
  'time-field-type': () => <TimeFieldStory />,
  'number-field-type': () => <NumberFieldStory />,
  'pin-field-type': () => <PinFieldStory />,
  'phone-field-type': () => <PhoneFieldStory />,
};
