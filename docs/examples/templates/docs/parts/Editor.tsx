import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';
import { FileField, FileFieldInput, FileFieldTrigger, FileTarget, Icon, Text } from '@vega-ui/react';
import { PaperclipIcon, UploadIcon } from '@vega-ui/icons';
import { createBlock, createId, isTextBlock, type Block, type BlockType, type Marks, type PageDoc, type Person } from '../data';
import { matchKinds, type BlockKind } from './blockKinds';
import { BlockContextArea } from './BlockContextArea';
import type { BlockAction } from './BlockMenuItems';
import { BlockView, type SlashState } from './BlockView';
import { EmptyTemplates } from './EmptyTemplates';
import type { Notify } from './types';

interface EditorProps {
  doc: PageDoc
  people: Person[]
  meId: string
  onChange: (update: (doc: PageDoc) => PageDoc) => void
  uploadFails: () => boolean
  notify: Notify
  onApplyTemplate: (title: string, blocks: Block[]) => void
}

interface FocusRequest {
  id: string
  caret: number | 'end'
}

const shortcuts: { prefix: string, type: BlockType }[] = [
  { prefix: '### ', type: 'heading3' },
  { prefix: '## ', type: 'heading2' },
  { prefix: '# ', type: 'heading1' },
  { prefix: '[] ', type: 'todo' },
  { prefix: '- ', type: 'bullet' },
  { prefix: '* ', type: 'bullet' },
  { prefix: '> ', type: 'quote' },
  { prefix: '```', type: 'code' },
];

const listKeys = ['ArrowDown', 'ArrowUp', 'Enter', 'Escape'];

const keepOwnText = (event: InputEvent) => {
  if (!event.isTrusted) event.preventDefault();
};

const markKeys: Partial<Record<string, keyof Marks>> = { b: 'bold', i: 'italic', e: 'code' };

const insertAfter = (blocks: Block[], afterId: string | null, added: Block[]) => {
  const index = afterId === null ? blocks.length - 1 : blocks.findIndex((block) => block.id === afterId);

  return [...blocks.slice(0, index + 1), ...added, ...blocks.slice(index + 1)];
};

const advance = (block: Block): Block => {
  const file = block.file;
  if (!file || file.failed || file.progress >= 100) return block;
  const next = Math.min(100, file.progress + 9);
  if (file.failAt !== null && next >= file.failAt) return { ...block, file: { ...file, progress: file.failAt, failed: true, failAt: null } };

  return { ...block, file: { ...file, progress: next } };
};

const fitHeight = (element: HTMLTextAreaElement) => {
  if (CSS.supports('field-sizing', 'content')) return;
  element.style.blockSize = 'auto';
  element.style.blockSize = `${element.scrollHeight}px`;
};

export function Editor({ doc, people, meId, onChange, uploadFails, notify, onApplyTemplate }: EditorProps) {
  const inputs = useRef(new Map<string, HTMLTextAreaElement>());
  const fileInput = useRef<HTMLInputElement>(null);
  const lastFocused = useRef<string | null>(null);
  const [focus, setFocus] = useState<FocusRequest | null>(null);
  const [slash, setSlash] = useState<SlashState | null>(null);
  const [commentFor, setCommentFor] = useState<string | null>(null);
  const blocks = doc.blocks;
  const uploading = blocks.some((block) => block.file !== null && block.file.progress < 100 && !block.file.failed);
  const blank = blocks.every((block) => isTextBlock(block.type) && block.text === '');

  useEffect(() => {
    if (!focus) return;
    const element = inputs.current.get(focus.id);
    if (!element) return;
    element.focus();
    const caret = focus.caret === 'end' ? element.value.length : focus.caret;
    element.setSelectionRange(caret, caret);
  }, [focus]);

  useEffect(() => {
    if (!uploading) return;
    const timer = setTimeout(() => {
      onChange((current) => ({ ...current, blocks: current.blocks.map(advance) }));
    }, 240);

    return () => clearTimeout(timer);
  }, [uploading, onChange]);

  const setBlocks = (update: (list: Block[]) => Block[]) => {
    onChange((current) => ({ ...current, blocks: update(current.blocks) }));
  };

  const patch = (id: string, values: Partial<Block>) => {
    setBlocks((list) => list.map((block) => (block.id === id ? { ...block, ...values } : block)));
  };

  const remove = (id: string) => {
    onChange((current) => ({
      ...current,
      blocks: current.blocks.length === 1 ? [createBlock('paragraph')] : current.blocks.filter((block) => block.id !== id),
      threads: current.threads.filter((thread) => thread.blockId !== id),
    }));
  };

  const textNeighbor = (id: string, step: 1 | -1) => {
    let index = blocks.findIndex((block) => block.id === id) + step;
    while (index >= 0 && index < blocks.length) {
      if (isTextBlock(blocks[index].type)) return blocks[index];
      index += step;
    }

    return undefined;
  };

  const register = (id: string, element: HTMLTextAreaElement | null) => {
    if (element === null) {
      inputs.current.delete(id);
      return;
    }
    inputs.current.set(id, element);
    element.addEventListener('beforeinput', keepOwnText);
    fitHeight(element);
  };

  const turnInto = (id: string, type: BlockType) => {
    patch(id, { type, checked: false });
    setFocus({ id, caret: 'end' });
  };

  const openComment = (blockId: string) => {
    onChange((current) => {
      if (current.threads.some((thread) => thread.blockId === blockId)) return current;

      return { ...current, threads: [...current.threads, { id: createId(), blockId, comments: [] }] };
    });
    setCommentFor(blockId);
  };

  const act = (id: string, action: BlockAction) => {
    const index = blocks.findIndex((block) => block.id === id);
    const block = blocks[index];
    if (!block) return;

    if (action === 'comment') {
      openComment(id);
      return;
    }

    if (action === 'duplicate') {
      const copy = { ...block, id: createId() };
      setBlocks((list) => insertAfter(list, id, [copy]));
      if (isTextBlock(copy.type)) setFocus({ id: copy.id, caret: 'end' });
      return;
    }

    if (action === 'up' || action === 'down') {
      const swapWith = action === 'up' ? index - 1 : index + 1;
      if (swapWith < 0 || swapWith >= blocks.length) return;
      setBlocks((list) => {
        const next = [...list];
        next[index] = list[swapWith];
        next[swapWith] = list[index];

        return next;
      });
      return;
    }

    const neighbor = textNeighbor(id, -1) ?? textNeighbor(id, 1);
    const threads = doc.threads.filter((thread) => thread.blockId === id);
    remove(id);
    if (neighbor) setFocus({ id: neighbor.id, caret: 'end' });
    notify({
      text: 'Block deleted',
      actionLabel: 'Undo',
      action: () => onChange((current) => {
        if (current.blocks.some((item) => item.id === id)) return current;

        return {
          ...current,
          blocks: [...current.blocks.slice(0, index), block, ...current.blocks.slice(index)],
          threads: [...current.threads, ...threads],
        };
      }),
    });
  };

  const pick = (kind: BlockKind) => {
    if (!slash) return;
    const block = blocks.find((item) => item.id === slash.blockId);
    setSlash(null);
    if (!block) return;
    const text = `${block.text.slice(0, slash.start)}${block.text.slice(slash.start + 1 + slash.query.length)}`;
    const empty = text.trim() === '';

    if (kind.type === 'file') {
      patch(block.id, { text });
      lastFocused.current = block.id;
      fileInput.current?.click();
      return;
    }

    if (kind.type === 'divider') {
      const next = createBlock('paragraph');
      const added = empty ? [next] : [createBlock('divider'), next];
      setBlocks((list) => insertAfter(list.map((item) => {
        if (item.id !== block.id) return item;
        if (empty) return { ...item, type: 'divider', text: '' };

        return { ...item, text };
      }), block.id, added));
      setFocus({ id: next.id, caret: 0 });
      return;
    }

    if (empty) {
      patch(block.id, { type: kind.type, text: '', checked: false });
      setFocus({ id: block.id, caret: 0 });
      return;
    }

    const created = createBlock(kind.type);
    setBlocks((list) => insertAfter(list.map((item) => (item.id === block.id ? { ...item, text } : item)), block.id, [created]));
    setFocus({ id: created.id, caret: 0 });
  };

  const onText = (block: Block, text: string, caret: number) => {
    if (block.type === 'paragraph') {
      const shortcut = shortcuts.find((item) => text.startsWith(item.prefix) && caret === item.prefix.length);
      if (shortcut) {
        patch(block.id, { type: shortcut.type, text: text.slice(shortcut.prefix.length) });
        setSlash(null);
        setFocus({ id: block.id, caret: 0 });
        return;
      }
    }

    const typedSlash = text.length === block.text.length + 1 && text[caret - 1] === '/' && (caret === 1 || /\s/.test(text[caret - 2]));

    if (typedSlash) {
      setSlash({ blockId: block.id, start: caret - 1, query: '' });
    } else if (slash && slash.blockId === block.id) {
      const query = text.slice(slash.start + 1, caret);
      const broken = caret <= slash.start || text[slash.start] !== '/' || query.includes('\n');
      const abandoned = query.endsWith(' ') && matchKinds(query).length === 0;
      if (broken || abandoned || query.length > 24) setSlash(null);
      else setSlash({ ...slash, query });
    }

    patch(block.id, { text });
  };

  const onSlashKey = (event: KeyboardEvent<HTMLTextAreaElement>, state: SlashState) => {
    if (matchKinds(state.query).length > 0) return listKeys.includes(event.key);
    if (event.key !== 'Escape') return false;

    event.preventDefault();
    setSlash(null);
    return true;
  };

  const onKeyDown = (block: Block, event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (slash && slash.blockId === block.id && onSlashKey(event, slash)) return;

    const element = event.currentTarget;
    const collapsed = element.selectionStart === element.selectionEnd;
    const atStart = collapsed && element.selectionStart === 0;
    const atEnd = collapsed && element.selectionEnd === element.value.length;
    const command = event.metaKey || event.ctrlKey;
    const key = event.key.toLowerCase();

    const mark = markKeys[key];
    if (command && mark) {
      event.preventDefault();
      patch(block.id, { marks: { ...block.marks, [mark]: !block.marks[mark] } });
      return;
    }

    if (command && key === 'd') {
      event.preventDefault();
      act(block.id, 'duplicate');
      return;
    }

    if (event.key === 'Enter' && !event.shiftKey && block.type !== 'code') {
      event.preventDefault();
      const listLike = block.type === 'todo' || block.type === 'bullet';
      if (listLike && block.text === '') {
        patch(block.id, { type: 'paragraph' });
        return;
      }
      const before = block.text.slice(0, element.selectionStart);
      const after = block.text.slice(element.selectionEnd);
      const created = createBlock(listLike ? block.type : 'paragraph', after);
      setBlocks((list) => insertAfter(list.map((item) => (item.id === block.id ? { ...item, text: before } : item)), block.id, [created]));
      setFocus({ id: created.id, caret: 0 });
      return;
    }

    if (event.key === 'Backspace' && atStart) {
      if (block.type !== 'paragraph') {
        event.preventDefault();
        patch(block.id, { type: 'paragraph' });
        return;
      }
      const index = blocks.findIndex((item) => item.id === block.id);
      const previous = blocks[index - 1];
      if (!previous) return;
      if (!isTextBlock(previous.type)) {
        if (block.text !== '') return;
        event.preventDefault();
        remove(block.id);
        return;
      }
      event.preventDefault();
      onChange((current) => ({
        ...current,
        blocks: current.blocks
          .filter((item) => item.id !== block.id)
          .map((item) => (item.id === previous.id ? { ...item, text: `${item.text}${block.text}` } : item)),
        threads: current.threads.filter((thread) => thread.blockId !== block.id),
      }));
      setFocus({ id: previous.id, caret: previous.text.length });
      return;
    }

    if (event.key === 'ArrowUp' && atStart) {
      const previous = textNeighbor(block.id, -1);
      if (!previous) return;
      event.preventDefault();
      setFocus({ id: previous.id, caret: 'end' });
      return;
    }

    if (event.key === 'ArrowDown' && atEnd) {
      const next = textNeighbor(block.id, 1);
      if (!next) return;
      event.preventDefault();
      setFocus({ id: next.id, caret: 0 });
    }
  };

  const addFiles = (files: readonly File[]) => {
    if (files.length === 0) return;
    const added = files.map((file) => createBlock('file', '', {
      file: {
        name: file.name,
        size: file.size,
        kind: file.type.startsWith('image/') ? 'image' : 'file',
        src: null,
        blob: file,
        progress: 0,
        failed: false,
        failAt: uploadFails() ? 64 : null,
      },
    }));
    const after = blocks.some((block) => block.id === lastFocused.current) ? lastFocused.current : null;
    setBlocks((list) => insertAfter(list, after, added));
    if (fileInput.current) fileInput.current.value = '';
  };

  const reply = (blockId: string, text: string) => {
    onChange((current) => ({
      ...current,
      threads: current.threads.map((thread) => {
        if (thread.blockId !== blockId) return thread;

        return { ...thread, comments: [...thread.comments, { id: createId(), authorId: meId, text, at: Date.now() }] };
      }),
    }));
  };

  const changeCommentOpen = (blockId: string, open: boolean) => {
    if (open) {
      setCommentFor(blockId);
      return;
    }
    setCommentFor(null);
    onChange((current) => {
      const thread = current.threads.find((item) => item.blockId === blockId);
      if (!thread || thread.comments.length > 0) return current;

      return { ...current, threads: current.threads.filter((item) => item.blockId !== blockId) };
    });
  };

  const resolve = (blockId: string) => {
    const resolved = doc.threads.find((thread) => thread.blockId === blockId);
    setCommentFor(null);
    onChange((current) => ({ ...current, threads: current.threads.filter((thread) => thread.blockId !== blockId) }));
    if (!resolved) return;
    notify({
      text: 'Thread resolved',
      actionLabel: 'Undo',
      action: () => onChange((current) => {
        if (current.threads.some((thread) => thread.blockId === blockId)) return current;

        return { ...current, threads: [...current.threads, resolved] };
      }),
    });
  };

  const copy = (text: string) => {
    navigator.clipboard.writeText(text).then(
      () => notify({ text: 'Code copied' }),
      () => notify({ text: 'Couldn’t copy. Select the code and copy it.' }),
    );
  };

  const rememberFocus = (event: FocusEvent<HTMLDivElement>) => {
    const row = event.target.closest('[data-block]');
    if (row) lastFocused.current = row.getAttribute('data-block');
  };

  const placeholderFor = (block: Block) => {
    if (block.type === 'heading1' || block.type === 'heading2' || block.type === 'heading3') return block.type.replace('heading', 'Heading ');
    if (block.type === 'todo') return 'To-do';
    if (block.type === 'bullet') return 'List';
    if (block.type === 'quote') return 'Quote';
    if (block.type === 'callout') return 'Write a callout';
    if (block.type === 'toggle') return 'Toggle';
    if (block.type === 'code') return 'Code';

    return 'Type “/” for commands';
  };

  return (
    <FileTarget multiple className='docsDropZone' onAcceptFiles={addFiles}>
      <BlockContextArea blocks={blocks} onAction={act} onTurnInto={turnInto}>
        <div className='docsBlocks' onFocus={rememberFocus}>
          {blocks.map((block, index) => (
            <BlockView
              key={block.id}
              block={block}
              first={index === 0}
              last={index === blocks.length - 1}
              thread={doc.threads.find((thread) => thread.blockId === block.id)}
              people={people}
              placeholder={placeholderFor(block)}
              slash={slash && slash.blockId === block.id ? slash : null}
              commentOpen={commentFor === block.id}
              register={register}
              onText={onText}
              onKeyDown={onKeyDown}
              onPatch={patch}
              onTurnInto={turnInto}
              onAction={act}
              onSlashPick={pick}
              onSlashClose={() => setSlash(null)}
              onChangeCommentOpen={changeCommentOpen}
              onReply={reply}
              onResolve={resolve}
              onRetryUpload={(id) => {
                const target = blocks.find((item) => item.id === id);
                if (target?.file) patch(id, { file: { ...target.file, failed: false } });
              }}
              onCopy={copy}
            />
          ))}
        </div>
      </BlockContextArea>
      {blank && <EmptyTemplates onApply={onApplyTemplate} />}
      <div className='docsDropHint'>
        <Icon size='sm' className='docsMuted'><UploadIcon /></Icon>
        <Text textStyle='caption' className='docsMuted'>Drop or paste images and files anywhere on the page, or</Text>
        <FileField multiple onChangeFiles={addFiles}>
          <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
            <FileFieldInput ref={fileInput} />
            <Icon size='xs'><PaperclipIcon /></Icon>
            Browse
          </FileFieldTrigger>
        </FileField>
      </div>
    </FileTarget>
  );
}
