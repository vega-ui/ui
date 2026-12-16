import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent, type RefObject, type SyntheticEvent } from 'react';
import {
  Badge,
  Button,
  Combobox,
  ComboboxInput,
  FileField,
  FileFieldInput,
  FileFieldTrigger,
  FileTarget,
  Icon,
  Kbd,
  KbdShortcut,
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
  Text,
  TextArea,
  ToggleGroup,
  ToggleGroupToggle,
  VisuallyHidden,
} from '@vega-ui/react';
import { ArrowUpIcon, AtSignIcon, ChevronDownIcon, GlobeIcon, LightbulbIcon, PaperclipIcon, SquareIcon, UploadIcon } from '@vega-ui/icons';
import { contextSources, findTrigger, matchPrompts, triggerKey, type ComposerCommands } from '../commands';
import { models, type ContextItem, type FileInfo, type ModelId, type Project } from '../data';
import { CommandList, CommandNote } from './CommandMenu';
import { ContextTokens } from './ContextTokens';
import { CloseButton, Hint } from './Controls';
import { FileChip } from './FileChip';

export interface Draft {
  text: string
  files: FileInfo[]
  context: ContextItem[]
  model: ModelId
  tools: string[]
}

interface ComposerProps {
  draft: Draft
  busy: boolean
  inputRef: RefObject<HTMLTextAreaElement | null>
  autoFocus: boolean
  placeholder: string
  commands: ComposerCommands
  projects: Project[]
  menuPlacement: 'top' | 'bottom'
  onChange: (draft: Draft) => void
  onSend: () => void
  onStop: () => void
}

let fileSequence = 0;

const keepOwnText = (event: InputEvent) => {
  if (!event.isTrusted) event.preventDefault();
};

const toFileInfo = (file: File): FileInfo => {
  fileSequence += 1;

  return { id: `file-${fileSequence}`, name: file.name, size: file.size, type: file.type, file };
};

export function Composer({ draft, busy, inputRef, autoFocus, placeholder, commands, projects, menuPlacement, onChange, onSend, onStop }: ComposerProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [caret, setCaret] = useState(0);
  const [dismissed, setDismissed] = useState<string | null>(null);
  const empty = draft.text.trim() === '' && draft.files.length === 0;
  const model = models.find((item) => item.id === draft.model) ?? models[0];

  const found = findTrigger(draft.text, caret);
  const trigger = found && triggerKey(found) !== dismissed ? found : null;
  const prompts = trigger?.kind === 'prompt' ? matchPrompts(commands.data?.prompts ?? [], trigger.query) : [];
  const sources = trigger?.kind === 'context' ? contextSources(commands.data, projects, draft.context, trigger.query) : [];
  const count = trigger?.kind === 'prompt' ? prompts.length : sources.length;
  const listed = trigger !== null && commands.status === 'ready' && count > 0;
  const hasAny = trigger?.kind === 'prompt' ? (commands.data?.prompts.length ?? 0) > 0 : (commands.data?.files.length ?? 0) + projects.length > 0;

  useEffect(() => {
    const input = inputRef.current;
    input?.addEventListener('beforeinput', keepOwnText);

    return () => input?.removeEventListener('beforeinput', keepOwnText);
  }, [inputRef]);

  const placeCaret = (position: number) => {
    window.requestAnimationFrame(() => {
      const input = inputRef.current;
      if (!input) return;

      input.focus();
      input.setSelectionRange(position, position);
      setCaret(position);
    });
  };

  const attach = (files: readonly File[]) => {
    if (files.length === 0) return;

    onChange({ ...draft, files: [...draft.files, ...files.map(toFileInfo)] });
    const input = fileInput.current;
    if (!input) return;

    input.value = '';
    input.dispatchEvent(new Event('change', { bubbles: true }));
  };

  const removeFile = (id: string) => {
    onChange({ ...draft, files: draft.files.filter((file) => file.id !== id) });
    inputRef.current?.focus();
  };

  const removeContext = (id: string) => {
    onChange({ ...draft, context: draft.context.filter((item) => item.id !== id) });
  };

  const pick = (value: string | null) => {
    if (!trigger) return;

    setDismissed(null);
    const after = draft.text.slice(trigger.end);
    if (trigger.kind === 'prompt') {
      const prompt = prompts.find((item) => item.id === value);
      if (!prompt) return;

      onChange({ ...draft, text: `${prompt.text}${after}` });
      placeCaret(prompt.text.length);
      return;
    }

    const source = sources.find((item) => item.id === value);
    if (!source) return;

    const before = draft.text.slice(0, trigger.start);
    onChange({ ...draft, text: `${before}${after}`, context: [...draft.context, { id: source.id, kind: source.kind, name: source.name }] });
    placeCaret(before.length);
  };

  const addMention = () => {
    const input = inputRef.current;
    const position = input ? input.selectionStart : draft.text.length;
    const before = draft.text.slice(0, position);
    const spacer = before === '' || before.endsWith(' ') || before.endsWith('\n') ? '' : ' ';
    const text = `${before}${spacer}@${draft.text.slice(position)}`;
    onChange({ ...draft, text });
    setDismissed(null);
    if (commands.status === 'idle') commands.load();
    placeCaret(before.length + spacer.length + 1);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) {
      onStop();
      return;
    }

    if (!empty) onSend();
  };

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const { value, selectionStart } = event.currentTarget;
    const next = findTrigger(value, selectionStart);
    setCaret(selectionStart);
    if (!next) setDismissed(null);
    if (next && commands.status === 'idle') commands.load();
    onChange({ ...draft, text: value });
  };

  const handleSelect = (event: SyntheticEvent<HTMLTextAreaElement>) => {
    setCaret(event.currentTarget.selectionStart);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) return;

    if (trigger && event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      setDismissed(triggerKey(trigger));
      return;
    }

    if (listed) return;

    if (event.key !== 'Enter' || event.shiftKey) return;

    event.preventDefault();
    if (!busy && !empty) onSend();
  };

  let status = '';
  if (trigger && listed) status = `${count} ${trigger.kind === 'prompt' ? 'prompts' : 'results'}. Use the arrow keys to choose.`;

  return (
    <div className='aiChatComposerDock'>
      <FileTarget multiple onAcceptFiles={attach} asChild>
        <form className='aiChatComposer' aria-label='Message composer' onSubmit={submit}>
          {draft.context.length > 0 && <ContextTokens items={draft.context} className='aiChatComposerContext' onRemove={removeContext} />}
          {draft.files.length > 0 && (
            <ul className='aiChatFiles aiChatComposerFiles' aria-label='Files to send'>
              {draft.files.map((file) => (
                <FileChip key={file.id} file={file} action={<CloseButton type='button' label={`Remove ${file.name}`} onClick={() => removeFile(file.id)} />} />
              ))}
            </ul>
          )}
          <Combobox size='sm' autocomplete='none' value={null} open={listed} onChangeValue={pick}>
            <ComboboxInput asChild>
              <TextArea
                ref={inputRef}
                rows={1}
                autoFocus={autoFocus}
                aria-label='Message'
                placeholder={placeholder}
                className='aiChatComposerInput'
                value={draft.text}
                onChange={handleChange}
                onSelect={handleSelect}
                onKeyDown={handleKeyDown}
              />
            </ComboboxInput>
            {trigger && <CommandList kind={trigger.kind} prompts={prompts} sources={sources} placement={menuPlacement} />}
          </Combobox>
          <VisuallyHidden role='status'>{status}</VisuallyHidden>
          {trigger && !listed && (
            <div className='aiChatCommandAnchor' data-placement={menuPlacement}>
              <CommandNote kind={trigger.kind} status={commands.status} hasAny={hasAny} onRetry={commands.retry} />
            </div>
          )}
          <div className='aiChatComposerBar'>
            <FileField multiple onChangeFiles={attach}>
              <FileFieldTrigger square size='sm' variant='secondary' appearance='transparent'>
                <FileFieldInput ref={fileInput} aria-label='Attach files' />
                <Icon size='sm'><PaperclipIcon /></Icon>
              </FileFieldTrigger>
            </FileField>
            <Hint label='Add context'>
              <Button type='button' square size='sm' variant='secondary' appearance='transparent' aria-label='Add context' onClick={addMention}>
                <Icon size='sm'><AtSignIcon /></Icon>
              </Button>
            </Hint>
            <ToggleGroup aria-label='Tools' size='sm' multiple value={draft.tools} onChangeValue={(tools) => onChange({ ...draft, tools })}>
              <ToggleGroupToggle value='search' aria-label='Search the web' className='aiChatTool'>
                <Icon size='sm'><GlobeIcon /></Icon>
                <span className='aiChatToolText'>Search</span>
              </ToggleGroupToggle>
              <ToggleGroupToggle value='reasoning' aria-label='Reasoning' className='aiChatTool'>
                <Icon size='sm'><LightbulbIcon /></Icon>
                <span className='aiChatToolText'>Reason</span>
              </ToggleGroupToggle>
            </ToggleGroup>
            <Select size='sm' variant='inline' value={draft.model} onChangeValue={(value) => onChange({ ...draft, model: value ?? draft.model })} className='aiChatModel'>
              <SelectCombobox aria-label='Model'>
                <SelectValue>{model.name}</SelectValue>
                <SelectIcon><ChevronDownIcon /></SelectIcon>
              </SelectCombobox>
              <SelectListbox className='aiChatModelList'>
                {models.map((item) => (
                  <SelectOption key={item.id} value={item.id} label={item.name} className='aiChatModelOption'>
                    <span className='aiChatModelText'>
                      <span className='aiChatModelTitle'>
                        <Text textStyle='label'>{item.name}</Text>
                        {item.badge && <Badge variant='info' appearance='ghost' className='aiChatModelBadge'>{item.badge}</Badge>}
                      </span>
                      <Text textStyle='caption' className='aiChatMuted'>{item.description}</Text>
                    </span>
                  </SelectOption>
                ))}
              </SelectListbox>
            </Select>
            {busy ? (
              <Hint label='Stop generating'>
                <Button type='submit' square size='sm' aria-label='Stop generating' className='aiChatSend'>
                  <Icon size='xs'><SquareIcon fill='currentColor' /></Icon>
                </Button>
              </Hint>
            ) : (
              <Button type='submit' square size='sm' aria-label='Send message' disabled={empty} className='aiChatSend'>
                <Icon size='sm'><ArrowUpIcon strokeWidth={2.5} /></Icon>
              </Button>
            )}
          </div>
          <div className='aiChatDropHint' aria-hidden='true'>
            <Icon size='lg'><UploadIcon /></Icon>
            <Text textStyle='label'>Drop files to attach them</Text>
          </div>
        </form>
      </FileTarget>
      <Text textStyle='caption' className='aiChatMuted aiChatComposerHint'>
        <KbdShortcut textStyle='caption'><Kbd>/</Kbd></KbdShortcut>
        {' for prompts, '}
        <KbdShortcut textStyle='caption'><Kbd>@</Kbd></KbdShortcut>
        {' to add context, '}
        <KbdShortcut textStyle='caption'><Kbd>Enter</Kbd></KbdShortcut>
        {' to send. Vega can make mistakes.'}
      </Text>
    </div>
  );
}
