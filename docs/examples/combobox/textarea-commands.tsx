import type { ChangeEvent } from 'react';
import { Combobox, ComboboxInput, ComboboxListbox, HelperText, Label, ListboxOption, TextArea } from '@vega-ui/react';
import { useEffect, useId, useRef, useState } from 'react';

const commands = [
  { value: 'heading', label: 'Heading', text: '## ' },
  { value: 'checklist', label: 'Checklist', text: '- [ ] ' },
  { value: 'quote', label: 'Quote', text: '> ' },
  { value: 'divider', label: 'Divider', text: '---\n' },
];

const commandBeforeCaret = (text: string, caret: number) => /(?:^|\s)\/(\w*)$/.exec(text.slice(0, caret))?.[1] ?? null;

const keepOwnText = (event: InputEvent) => {
  if (!event.isTrusted) event.preventDefault();
};

export default function TextareaCommands() {
  const id = useId();
  const textarea = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState('');
  const [query, setQuery] = useState<string | null>(null);
  const matches = query === null ? [] : commands.filter((command) => command.label.toLowerCase().startsWith(query.toLowerCase()));

  useEffect(() => {
    const element = textarea.current;
    element?.addEventListener('beforeinput', keepOwnText);

    return () => element?.removeEventListener('beforeinput', keepOwnText);
  }, []);

  const onChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setText(event.target.value);
    setQuery(commandBeforeCaret(event.target.value, event.target.selectionStart));
  };

  const insertCommand = (value: string | null) => {
    const command = commands.find((entry) => entry.value === value);
    const element = textarea.current;
    if (!command || !element || query === null) return;

    const caret = element.selectionStart;
    const start = caret - query.length - 1;
    const position = start + command.text.length;
    setText(text.slice(0, start) + command.text + text.slice(caret));
    setQuery(null);
    requestAnimationFrame(() => element.setSelectionRange(position, position));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)', width: '100%', maxWidth: 360 }}>
      <Label htmlFor={id}>Note</Label>
      <Combobox
        autocomplete='none'
        value={null}
        open={query !== null}
        onChangeOpen={(next) => {
          if (!next) setQuery(null);
        }}
        onChangeValue={insertCommand}
      >
        <ComboboxInput asChild id={id} aria-describedby={`${id}-hint`}>
          <TextArea ref={textarea} rows={4} value={text} onChange={onChange} style={{ width: '100%', resize: 'vertical' }} />
        </ComboboxInput>
        <ComboboxListbox aria-label='Commands'>
          {matches.map((command, index) => <ListboxOption key={command.value} value={command.value} autoFocus={index === 0}>{command.label}</ListboxOption>)}
        </ComboboxListbox>
      </Combobox>
      <HelperText id={`${id}-hint`}>Type / to insert a heading, a checklist, a quote or a divider.</HelperText>
    </div>
  );
}
