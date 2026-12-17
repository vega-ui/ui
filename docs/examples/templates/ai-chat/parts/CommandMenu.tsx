import type { MouseEvent, ReactNode } from 'react';
import { Button, ComboboxListbox, Icon, ListboxOption, Spinner, Text } from '@vega-ui/react';
import { FileTextIcon, FolderIcon, SquareSlashIcon } from '@vega-ui/icons';
import { contextHue, promptHue } from '../hues';
import type { ComposerDataStatus, TriggerKind } from '../commands';
import type { ContextSource, SavedPrompt } from '../data';

const menuTitle = (kind: TriggerKind) => (kind === 'prompt' ? 'Saved prompts' : 'Add context');

interface CommandListProps {
  kind: TriggerKind
  prompts: SavedPrompt[]
  sources: ContextSource[]
  placement: 'top' | 'bottom'
}

export function CommandList({ kind, prompts, sources, placement }: CommandListProps) {
  const title = menuTitle(kind);

  return (
    <ComboboxListbox aria-label={title} data-placement={placement} style={{ positionAnchor: '--ai-chat-composer' }} className='aiChatCommandListbox'>
      <Text textStyle='caption' aria-hidden='true' className='aiChatCommandTitle'>{title}</Text>
      <div className='aiChatCommandList'>
        {kind === 'prompt' ? prompts.map((prompt, index) => (
          <ListboxOption key={prompt.id} value={prompt.id} autoFocus={index === 0} className='aiChatCommandOption'>
            <span className='aiChatHueTile' data-hue={promptHue} aria-hidden='true'><Icon size='xs'><SquareSlashIcon /></Icon></span>
            <span className='aiChatCommandText'>
              <Text textStyle='label' className='aiChatTruncate' dir='auto'>{`/${prompt.command}`}</Text>
              <Text textStyle='caption' className='aiChatMuted aiChatTruncate'>{prompt.description}</Text>
            </span>
          </ListboxOption>
        )) : sources.map((source, index) => (
          <ListboxOption key={source.id} value={source.id} autoFocus={index === 0} className='aiChatCommandOption'>
            <span className='aiChatHueTile' data-hue={contextHue(source)} aria-hidden='true'><Icon size='xs'>{source.kind === 'project' ? <FolderIcon /> : <FileTextIcon />}</Icon></span>
            <span className='aiChatCommandText'>
              <Text textStyle='label' className='aiChatTruncate' dir='auto'>{source.name}</Text>
              <Text textStyle='caption' className='aiChatMuted aiChatTruncate'>{source.detail}</Text>
            </span>
          </ListboxOption>
        ))}
      </div>
    </ComboboxListbox>
  );
}

interface CommandNoteProps {
  kind: TriggerKind
  status: ComposerDataStatus
  hasAny: boolean
  onRetry: () => void
}

const keepFocus = (event: MouseEvent) => event.preventDefault();

function MenuNote({ children }: { children: ReactNode }) {
  return <div className='aiChatCommandNote'>{children}</div>;
}

export function CommandNote({ kind, status, hasAny, onRetry }: CommandNoteProps) {
  const noun = kind === 'prompt' ? 'prompts' : 'files and projects';
  let body: ReactNode;

  if (status === 'loading' || status === 'idle') {
    body = (
      <MenuNote>
        <Spinner size={1} variant='secondary' aria-hidden='true' />
        <Text textStyle='body-sm' className='aiChatMuted'>{`Loading ${noun}…`}</Text>
      </MenuNote>
    );
  } else if (status === 'error') {
    body = (
      <MenuNote>
        <Text textStyle='body-sm' className='aiChatMuted'>{`Couldn’t load ${noun}.`}</Text>
        <Button size='sm' variant='secondary' appearance='ghost' onClick={onRetry}>Retry</Button>
      </MenuNote>
    );
  } else {
    let text = kind === 'prompt' ? 'No prompts match. Keep typing to send it as a message.' : 'Nothing matches.';
    if (!hasAny) text = kind === 'prompt' ? 'No saved prompts yet. Prompts you save show up here.' : 'No files or projects yet. Attach a file or create a project first.';
    body = <MenuNote><Text textStyle='body-sm' className='aiChatMuted'>{text}</Text></MenuNote>;
  }

  return (
    <div className='aiChatCommandMenu' onMouseDown={keepFocus}>
      <Text textStyle='caption' className='aiChatCommandTitle'>{menuTitle(kind)}</Text>
      {body}
    </div>
  );
}
