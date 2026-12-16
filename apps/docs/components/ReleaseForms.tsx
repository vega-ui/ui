'use client';

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import {
  Button,
  Checkbox,
  CheckboxCheckedIcon,
  CheckboxIndicator,
  CheckboxInput,
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorField,
  ColorFieldInput,
  ColorFieldTrigger,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  DateField,
  DateFieldInput,
  FileField,
  FileFieldClear,
  FileFieldInput,
  FileFieldTrigger,
  FileFieldValue,
  Heading,
  Icon,
  Label,
  NumberField,
  NumberFieldDecrementButton,
  NumberFieldIncrementButton,
  NumberFieldInput,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  SegmentedControlItemInput,
  Select,
  SelectCombobox,
  SelectHiddenSelect,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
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
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { CheckIcon, ChevronDownIcon, FormInputIcon, MinusIcon, PlusIcon, RotateCcwIcon, SendIcon, ShieldCheckIcon, WandSparklesIcon, XIcon, ZapIcon } from '@vega-ui/icons';
import { ReleaseCopy } from './ReleaseCopy';
import { ReleaseFacts } from './ReleaseFacts';
import { useDictionary } from './LocaleProvider';
import section from './ReleaseSection.module.css';
import styles from './ReleaseForms.module.css';

const FACT_ICONS = [SendIcon, RotateCcwIcon, WandSparklesIcon, ShieldCheckIcon, ZapIcon, FormInputIcon];

const VISIBILITIES = ['private', 'team', 'public'] as const;

const readEntry = (value: FormDataEntryValue) => {
  if (value instanceof File) return `File(${JSON.stringify(value.name)})`;

  return JSON.stringify(value);
};

const readEntries = (form: HTMLFormElement) => [...new FormData(form)].map(([name, value]) => `${name}: ${readEntry(value)}`);

export const ReleaseForms = () => {
  const t = useDictionary().release.forms;
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [entries, setEntries] = useState<string[]>([]);
  const [sent, setSent] = useState(false);

  const read = () => {
    if (!form.current) return;

    setEntries(readEntries(form.current));
  };

  useEffect(read, []);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    read();
    setSent(true);
  };

  const onEdit = () => {
    read();
    setSent(false);
  };

  return (
    <section className={section.section} aria-labelledby={`${id}-title`}>
      <div className={section.header}>
        <Text textStyle='title-lg' className={`${section.eyebrow} ${section.reveal}`}>{t.eyebrow}</Text>
        <Heading textStyle='display' id={`${id}-title`} as='h2' className={`${section.title} ${section.reveal}`}>{t.title}</Heading>
      </div>
      <div className={section.device}>
        <div className={`${section.screen} ${styles.screen}`}>
          <form
            ref={form}
            className={styles.form}
            onSubmit={onSubmit}
            onChange={onEdit}
            onInput={onEdit}
            onReset={() => requestAnimationFrame(onEdit)}
          >
            <div className={styles.field}>
              <Label htmlFor={`${id}-project`}>{t.project}</Label>
              <TextField>
                <TextFieldInput id={`${id}-project`} name='project' required defaultValue='Atlas' />
              </TextField>
            </div>
            <div className={styles.field}>
              <Label htmlFor={`${id}-email`}>{t.email}</Label>
              <TextField>
                <TextFieldInput id={`${id}-email`} name='email' type='email' required placeholder='name@company.com' />
              </TextField>
            </div>
            <div className={styles.field}>
              <Label id={`${id}-framework`}>{t.framework}</Label>
              <Select defaultValue='react'>
                <SelectHiddenSelect name='framework' />
                <SelectCombobox aria-labelledby={`${id}-framework`}>
                  <SelectValue />
                  <SelectIcon><ChevronDownIcon /></SelectIcon>
                </SelectCombobox>
                <SelectListbox>
                  <SelectOption value='react'>React</SelectOption>
                  <SelectOption value='vue'>Vue</SelectOption>
                  <SelectOption value='svelte'>Svelte</SelectOption>
                </SelectListbox>
              </Select>
            </div>
            <div className={styles.field}>
              <Label htmlFor={`${id}-start`}>{t.start}</Label>
              <DateField format='dd.MM.yyyy' defaultValue='2027-01-11'>
                <DateFieldInput id={`${id}-start`} name='start' placeholder='dd.mm.yyyy' />
              </DateField>
            </div>
            <div className={styles.field}>
              <Label id={`${id}-visibility`}>{t.visibility}</Label>
              <SegmentedControl name='visibility' defaultValue='team' aria-labelledby={`${id}-visibility`}>
                {VISIBILITIES.map((value) => (
                  <SegmentedControlItem key={value} value={value}>
                    <SegmentedControlItemInput />
                    {t.visibilities[value]}
                  </SegmentedControlItem>
                ))}
                <SegmentedControlIndicator />
              </SegmentedControl>
            </div>
            <div className={styles.field}>
              <Label htmlFor={`${id}-seats`}>{t.seats}</Label>
              <NumberField min={1} max={50} defaultValue={5}>
                <NumberFieldDecrementButton square aria-label={t.fewer}><Icon><MinusIcon /></Icon></NumberFieldDecrementButton>
                <NumberFieldInput id={`${id}-seats`} name='seats' />
                <NumberFieldIncrementButton square aria-label={t.more}><Icon><PlusIcon /></Icon></NumberFieldIncrementButton>
              </NumberField>
            </div>
            <div className={styles.field}>
              <Label htmlFor={`${id}-color`}>{t.color}</Label>
              <ColorField defaultValue='#3b82f6'>
                <Popover placement='bottom-start'>
                  <PopoverTrigger asChild>
                    <ColorFieldTrigger square aria-label={t.pickColor}>
                      <ColorSwatch size='xs' />
                    </ColorFieldTrigger>
                  </PopoverTrigger>
                  <PopoverContent role='dialog' aria-label={t.pickColor}>
                    <div className={styles.picker}>
                      <ColorArea className={styles.area}>
                        <ColorAreaThumb />
                        <ColorAreaInput axis='x' aria-label={t.saturation} />
                        <ColorAreaInput axis='y' aria-label={t.brightness} />
                      </ColorArea>
                      <ColorSlider channel='hue'>
                        <ColorSliderTrack />
                        <SliderThumb>
                          <SliderThumbInput aria-label={t.hue} />
                          <ColorSliderThumb />
                        </SliderThumb>
                      </ColorSlider>
                    </div>
                  </PopoverContent>
                </Popover>
                <ColorFieldInput id={`${id}-color`} name='color' placeholder='#rrggbb' />
              </ColorField>
            </div>
            <div className={styles.field}>
              <Label htmlFor={`${id}-budget`}>{t.budget}</Label>
              <Slider defaultValue={40}>
                <SliderTrack>
                  <SliderRange />
                </SliderTrack>
                <SliderThumb>
                  <SliderThumbInput id={`${id}-budget`} name='budget' />
                  <SliderThumbIndicator />
                </SliderThumb>
              </Slider>
            </div>
            <div className={`${styles.field} ${styles.wide}`}>
              <Label htmlFor={`${id}-brief`}>{t.brief}</Label>
              <FileField accept='.pdf'>
                <TextField>
                  <FileFieldTrigger variant='secondary' appearance='ghost'>
                    <FileFieldInput id={`${id}-brief`} name='brief' />
                    {t.choose}
                  </FileFieldTrigger>
                  <FileFieldValue placeholder={t.noFile} />
                  <FileFieldClear square aria-label={t.clear}><Icon size='xs'><XIcon /></Icon></FileFieldClear>
                </TextField>
              </FileField>
            </div>
            <div className={styles.setting}>
              <Label htmlFor={`${id}-notify`}>{t.notify}</Label>
              <Switch>
                <SwitchInput id={`${id}-notify`} name='notify' defaultChecked />
                <SwitchIndicator />
              </Switch>
            </div>
            <Checkbox className={styles.check}>
              <CheckboxInput name='updates' />
              <CheckboxIndicator>
                <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
              </CheckboxIndicator>
              <Text textStyle='body'>{t.updates}</Text>
            </Checkbox>
            <div className={styles.actions}>
              <Button type='reset' size='sm' variant='secondary' appearance='transparent'>{t.reset}</Button>
              <Button size='sm'>{t.submit}</Button>
            </div>
          </form>
          <div className={styles.output}>
            <Text textStyle='label' className={styles.label}>{sent ? t.sent : t.output}</Text>
            <pre aria-live='polite' data-sent={sent || undefined}><code>{`FormData {\n${entries.map((entry) => `  ${entry}`).join('\n')}\n}`}</code></pre>
          </div>
        </div>
      </div>
      <ReleaseCopy text={t.text} className={section.reveal} />
      <ReleaseFacts icons={FACT_ICONS} facts={t.facts} />
    </section>
  );
};
