'use client';

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import {
  Button,
  Checkbox,
  CheckboxCheckedIcon,
  CheckboxIndicator,
  CheckboxInput,
  Heading,
  Label,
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
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { CheckIcon, ChevronDownIcon } from '@vega-ui/icons';
import { ReleaseCopy } from './ReleaseCopy';
import { ReleaseFacts } from './ReleaseFacts';
import { useDictionary } from './LocaleProvider';
import section from './ReleaseSection.module.css';
import styles from './ReleaseForms.module.css';

const readEntries = (form: HTMLFormElement) => [...new FormData(form)].map(([name, value]) => `${name}: ${JSON.stringify(String(value))}`);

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
              <Label htmlFor={`${id}-volume`}>{t.volume}</Label>
              <Slider defaultValue={40}>
                <SliderTrack>
                  <SliderRange />
                </SliderTrack>
                <SliderThumb>
                  <SliderThumbInput id={`${id}-volume`} name='volume' />
                  <SliderThumbIndicator />
                </SliderThumb>
              </Slider>
            </div>
            <Checkbox>
              <CheckboxInput name='updates' defaultChecked />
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
      <ReleaseFacts facts={t.facts} />
    </section>
  );
};
