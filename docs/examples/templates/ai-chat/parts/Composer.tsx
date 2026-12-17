import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent, type RefObject, type SyntheticEvent } from 'react';
import {
  Button,
  Combobox,
  ComboboxInput,
  FileField,
  FileFieldInput,
  FileTarget,
  Icon,
  Kbd,
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuItemIndicator,
  MenuTrigger,
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
  Separator,
  Text,
  TextArea,
  VisuallyHidden,
} from '@vega-ui/react';
import { ArrowUpIcon, AtSignIcon, CheckIcon, ChevronDownIcon, GlobeIcon, PaperclipIcon, PlusIcon, SquareIcon, UploadIcon, XIcon } from '@vega-ui/icons';
import { contextSources, findTrigger, matchPrompts, triggerKey, type ComposerCommands } from '../commands';
import { models, type ContextItem, type FileInfo, type ModelId, type Project } from '../data';
import { CommandList, CommandNote } from './CommandMenu';
import { ContextTokens } from './ContextTokens';
import { CloseButton, Hint } from './Controls';
import { FileChip } from './FileChip';
import { FollowUps } from './FollowUps';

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
  suggestions: string[]
  onSuggestion: (text: string) => void
  onChange: (draft: Draft) => void
  onSend: () => void
  onStop: () => void
}

const modes = [
  { id: 'fast', label: 'Fast', description: 'Answers right away' },
  { id: 'reasoning', label: 'Reasoning', description: 'Thinks longer on hard problems' },
];

const addHint = (
  <>
    Add files and tools. Type <Kbd>/</Kbd> for prompts, <Kbd>@</Kbd> to mention.
  </>
);

let fileSequence = 0;

const keepOwnText = (event: InputEvent) => {
  if (!event.isTrusted) event.preventDefault();
};

const toFileInfo = (file: File): FileInfo => {
  fileSequence += 1;

  return { id: `file-${fileSequence}`, name: file.name, size: file.size, type: file.type, file };
};

export function Composer({ draft, busy, inputRef, autoFocus, placeholder, commands, projects, menuPlacement, suggestions, onSuggestion, onChange, onSend, onStop }: ComposerProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [caret, setCaret] = useState(0);
  const [dismissed, setDismissed] = useState<string | null>(null);
  const empty = draft.text.trim() === '' && draft.files.length === 0;
  const searching = draft.tools.includes('search');
  const mode = draft.tools.includes('reasoning') ? 'reasoning' : 'fast';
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

  const setTool = (id: string, on: boolean) => {
    const others = draft.tools.filter((tool) => tool !== id);
    onChange({ ...draft, tools: on ? [...others, id] : others });
  };

  const pickModel = (value: string | null) => {
    const picked = models.find((item) => item.id === value);
    if (picked) onChange({ ...draft, model: picked.id });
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
      {suggestions.length > 0 && <FollowUps items={suggestions} onPick={onSuggestion} />}
      <FileTarget multiple onAcceptFiles={attach} asChild>
        <form className='aiChatComposer' aria-label='Message composer' onSubmit={submit}>
          <FileField multiple onChangeFiles={attach}>
            <FileFieldInput ref={fileInput} tabIndex={-1} aria-label='Attach files' />
          </FileField>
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
                dir='auto'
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
          <div className='aiChatComposerBar'>
            <Menu placement='top-start' size='sm'>
              <Hint label={addHint}>
                <MenuTrigger asChild>
                  <Button type='button' square size='sm' variant='secondary' appearance='transparent' aria-label='Add files and tools' className='aiChatPlus'>
                    <Icon size='sm'><PlusIcon /></Icon>
                  </Button>
                </MenuTrigger>
              </Hint>
              <MenuContent>
                <MenuItem onClick={() => fileInput.current?.click()}>
                  <Icon size='sm' className='aiChatMuted'><PaperclipIcon /></Icon>
                  Attach files
                </MenuItem>
                <MenuItem onClick={addMention}>
                  <Icon size='sm' className='aiChatMuted'><AtSignIcon /></Icon>
                  Mention a file or project
                </MenuItem>
                <Separator />
                <MenuCheckboxItem checked={searching} onChangeChecked={(checked) => setTool('search', checked)}>
                  <Icon size='sm' className='aiChatMuted'><GlobeIcon /></Icon>
                  <span className='aiChatMenuGrow'>Search the web</span>
                  <MenuItemIndicator><CheckIcon /></MenuItemIndicator>
                </MenuCheckboxItem>
              </MenuContent>
            </Menu>
            <Select size='sm' variant='inline' value={mode} onChangeValue={(value) => setTool('reasoning', value === 'reasoning')} className='aiChatPill'>
              <SelectCombobox aria-label='Mode'>
                <SelectValue>{mode === 'reasoning' ? 'Reasoning' : 'Fast'}</SelectValue>
                <SelectIcon><ChevronDownIcon /></SelectIcon>
              </SelectCombobox>
              <SelectListbox className='aiChatPillList'>
                {modes.map((item) => (
                  <SelectOption key={item.id} value={item.id} label={item.label} className='aiChatModelOption'>
                    <span className='aiChatModelText'>
                      <Text textStyle='label'>{item.label}</Text>
                      <Text textStyle='caption' className='aiChatMuted'>{item.description}</Text>
                    </span>
                  </SelectOption>
                ))}
              </SelectListbox>
            </Select>
            <Select size='sm' variant='inline' value={draft.model} onChangeValue={pickModel} className='aiChatPill'>
              <SelectCombobox aria-label='Model'>
                <SelectValue className='aiChatTruncate'>{model.name}</SelectValue>
                <SelectIcon><ChevronDownIcon /></SelectIcon>
              </SelectCombobox>
              <SelectListbox className='aiChatPillList'>
                {models.map((item) => (
                  <SelectOption key={item.id} value={item.id} label={item.name} className='aiChatModelOption'>
                    <span className='aiChatModelText'>
                      <Text textStyle='label'>{item.badge ? `${item.name} · ${item.badge}` : item.name}</Text>
                      <Text textStyle='caption' className='aiChatMuted'>{item.description}</Text>
                    </span>
                  </SelectOption>
                ))}
              </SelectListbox>
            </Select>
            {searching && (
              <Button type='button' size='sm' variant='primary' appearance='ghost' className='aiChatToolChip' aria-label='Turn off web search' onClick={() => setTool('search', false)}>
                <Icon size='xs'><GlobeIcon /></Icon>
                Search
                <Icon size='xs'><XIcon strokeWidth={2.5} /></Icon>
              </Button>
            )}
            {busy ? (
              <Hint label='Stop generating'>
                <Button type='submit' square size='sm' aria-label='Stop generating' className='aiChatSend'>
                  <Icon size='xs'><SquareIcon fill='currentColor' /></Icon>
                </Button>
              </Hint>
            ) : (
              <Hint label={<>Send <Kbd>Enter</Kbd></>}>
                <Button type='submit' square size='sm' aria-label='Send message' disabled={empty} className='aiChatSend'>
                  <Icon size='sm'><ArrowUpIcon strokeWidth={2.5} /></Icon>
                </Button>
              </Hint>
            )}
          </div>
          <VisuallyHidden role='status'>{status}</VisuallyHidden>
          {trigger && !listed && (
            <div className='aiChatCommandAnchor' data-placement={menuPlacement}>
              <CommandNote kind={trigger.kind} status={commands.status} hasAny={hasAny} onRetry={commands.retry} />
            </div>
          )}
          <div className='aiChatDropHint' aria-hidden='true'>
            <Icon size='lg'><UploadIcon /></Icon>
            <Text textStyle='label'>Drop files to attach them</Text>
          </div>
        </form>
      </FileTarget>
    </div>
  );
}
