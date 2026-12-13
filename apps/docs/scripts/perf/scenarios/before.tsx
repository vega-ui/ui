import type { ReactNode } from 'react';
import { composeStories } from '@storybook/react';
import { Accordion, AccordionContent, AccordionHeader, AccordionIcon, AccordionItem, AccordionTrigger } from '@lib/Accordion';
import { Button } from '@lib/Button';
import { Checkbox, CheckboxCheckedIcon, CheckboxHiddenInput, CheckboxIndicator } from '@lib/Checkbox';
import { DataGridSelectable, DataGridSelectableCell, DataGridSelectableRow, DataGridSelectableRowGroup } from '@lib/DataGridSelectable';
import { Dialog, DialogBackdrop, DialogContent, DialogPortal, DialogTrigger } from '@lib/Dialog';
import { Drawer, DrawerBackdrop, DrawerContent, DrawerPortal, DrawerTrigger } from '@lib/Drawer';
import { Popover, PopoverContent, PopoverTrigger } from '@lib/Popover';
import { Radio } from '@lib/Radio';
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem, SegmentedControlItemHiddenInput } from '@lib/SegmentedControl';
import { Select, SelectCombobox, SelectIcon, SelectListbox, SelectOption, SelectPortal, SelectValue } from '@lib/Select';
import { Slider, SliderHiddenInput, SliderProgress, SliderThumb } from '@lib/Slider';
import { Switch, SwitchHiddenInput, SwitchIndicator } from '@lib/Switch';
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

const { Default: CalendarStory } = composeStories(calendarStories);
const { Default: DayPickerStory } = composeStories(dayPickerStories);
const { DefaultSingle: MonthPickerStory } = composeStories(monthPickerStories);
const { Default: DateFieldStory } = composeStories(dateFieldStories);
const { Default: TimeFieldStory } = composeStories(timeFieldStories);
const { Default: NumberFieldStory } = composeStories(numberFieldStories);
const { FourDigitPIN: PinFieldStory } = composeStories(pinFieldStories);
const { Default: PhoneFieldStory } = composeStories(phoneFieldStories);

const grid = () => (
  <DataGridSelectable selection='multiple' defaultActive='0:0'>
    <DataGridSelectableRowGroup>
      {range(CELLS / COLUMNS).map((row) => (
        <DataGridSelectableRow key={row} row={row}>
          {range(COLUMNS).map((col) => (
            <DataGridSelectableCell key={col} col={col} style={{ width: 42, height: 32 }}>{col + 1}</DataGridSelectableCell>
          ))}
        </DataGridSelectableRow>
      ))}
    </DataGridSelectableRowGroup>
  </DataGridSelectable>
);

const select = () => (
  <Select defaultValue=''>
    <SelectCombobox>
      <SelectValue placeholder='Choose an option' />
      <SelectIcon><Glyph /></SelectIcon>
    </SelectCombobox>
    <SelectPortal>
      <SelectListbox>
        {range(OPTIONS).map((index) => <SelectOption key={index} value={`option-${index}`}>{`Option ${index + 1}`}</SelectOption>)}
      </SelectListbox>
    </SelectPortal>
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
    <CheckboxHiddenInput aria-label={`Checkbox ${index + 1}`} />
    <CheckboxIndicator>
      <CheckboxCheckedIcon><Glyph /></CheckboxCheckedIcon>
    </CheckboxIndicator>
  </Checkbox>
));

const switches = () => range(FIELDS).map((index) => (
  <Switch key={index}>
    <SwitchHiddenInput aria-label={`Switch ${index + 1}`} />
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
    <SliderProgress />
    <SliderThumb>
      <SliderHiddenInput aria-label={`Slider ${index + 1}`} />
    </SliderThumb>
  </Slider>
));

const segmentedControls = () => range(ITEMS).map((index) => (
  <SegmentedControl key={index} name={`segmented-${index}`} defaultValue='1'>
    {['1', '2', '3'].map((value) => (
      <SegmentedControlItem key={value} value={value}>
        <SegmentedControlItemHiddenInput />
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
    <DialogPortal>
      <DialogBackdrop>
        <DialogContent>{content}</DialogContent>
      </DialogBackdrop>
    </DialogPortal>
  </Dialog>
);

const drawer = () => (
  <Drawer>
    <DrawerTrigger asChild><Button>Open</Button></DrawerTrigger>
    <DrawerPortal>
      <DrawerBackdrop />
      <DrawerContent>{content}</DrawerContent>
    </DrawerPortal>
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
