import { useState, type FocusEvent, type KeyboardEvent, type SyntheticEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Attachment,
  AttachmentImage,
  AttachmentThumbnail,
  Button,
  ButtonBase,
  Checkbox,
  CheckboxCheckedIcon,
  CheckboxIndicator,
  CheckboxInput,
  Code,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Combobox,
  ComboboxInput,
  ComboboxListbox,
  Icon,
  ListboxOption,
  Menu,
  MenuContent,
  MenuTrigger,
  Popover,
  PopoverAnchor,
  PopoverContent,
  Progress,
  ProgressTrack,
  Separator,
  Text,
  TextArea,
} from '@vega-ui/react';
import { CheckIcon, ChevronRightIcon, CopyIcon, FileTextIcon, GripVerticalIcon, LightbulbIcon, RotateCwIcon } from '@vega-ui/icons';
import { formatFileSize, isTextBlock, type Block, type BlockType, type Marks, type Person, type Thread } from '../data';
import { matchKinds, type BlockKind } from './blockKinds';
import { BlockMenuItems, type BlockAction } from './BlockMenuItems';
import { CommentThread } from './CommentThread';
import { FormatBar } from './FormatBar';
import { smallSquare } from './common';

export interface SlashState {
  blockId: string
  start: number
  query: string
}

export interface BlockViewProps {
  block: Block
  first: boolean
  last: boolean
  thread: Thread | undefined
  people: Person[]
  placeholder: string
  slash: SlashState | null
  commentOpen: boolean
  register: (id: string, element: HTMLTextAreaElement | null) => void
  onText: (block: Block, text: string, caret: number) => void
  onKeyDown: (block: Block, event: KeyboardEvent<HTMLTextAreaElement>) => void
  onPatch: (id: string, patch: Partial<Block>) => void
  onTurnInto: (id: string, type: BlockType) => void
  onAction: (id: string, action: BlockAction) => void
  onSlashPick: (kind: BlockKind) => void
  onSlashClose: () => void
  onChangeCommentOpen: (blockId: string, open: boolean) => void
  onReply: (blockId: string, text: string) => void
  onResolve: (blockId: string) => void
  onRetryUpload: (id: string) => void
  onCopy: (text: string) => void
}

const inputLabels: Record<BlockType, string> = {
  paragraph: 'Text',
  heading1: 'Heading 1',
  heading2: 'Heading 2',
  heading3: 'Heading 3',
  todo: 'To-do',
  bullet: 'List item',
  quote: 'Quote',
  code: 'Code',
  callout: 'Callout',
  toggle: 'Toggle title',
  file: 'File',
  divider: 'Divider',
};

function FileBlock({ block, onRetry }: { block: Block, onRetry: () => void }) {
  const file = block.file;
  if (!file) return null;
  const busy = file.progress < 100 && !file.failed;

  return (
    <Attachment className='docsFile' aria-busy={busy || undefined} aria-invalid={file.failed || undefined}>
      <AttachmentThumbnail className={file.kind === 'image' ? 'docsFileImage' : undefined}>
        {file.kind === 'image' && <AttachmentImage file={file.blob} src={file.src ?? undefined} alt='' />}
        <Icon><FileTextIcon /></Icon>
      </AttachmentThumbnail>
      <div className='docsFileText'>
        <Text textStyle='body-sm' className='docsEllipsis' title={file.name}>{file.name}</Text>
        {busy && (
          <Progress size='sm' value={file.progress} aria-label={`Uploading ${file.name}`}>
            <ProgressTrack />
          </Progress>
        )}
        {file.failed && <Text textStyle='caption' className='docsError'>Upload failed</Text>}
        {!busy && !file.failed && <Text textStyle='caption' className='docsMuted'>{formatFileSize(file.size)}</Text>}
      </div>
      {file.failed && (
        <Button size='sm' variant='secondary' appearance='ghost' onClick={onRetry}>
          <Icon size='xs'><RotateCwIcon /></Icon>
          Retry
        </Button>
      )}
    </Attachment>
  );
}

export function BlockView(props: BlockViewProps) {
  const { block, thread, slash } = props;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [selected, setSelected] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const text = isTextBlock(block.type);
  const slashOpen = slash !== null;
  const slashKinds = slash ? matchKinds(slash.query) : [];

  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
    setFocused(false);
    setSelected(false);
  };

  const onSelect = (event: SyntheticEvent<HTMLTextAreaElement>) => {
    setSelected(event.currentTarget.selectionStart !== event.currentTarget.selectionEnd);
  };

  const closeSlash = (open: boolean) => {
    if (!open) props.onSlashClose();
  };

  const pickSlash = (type: BlockType | null) => {
    const kind = slashKinds.find((item) => item.type === type);
    if (kind) props.onSlashPick(kind);
  };

  const input = (
    <Combobox<BlockType> size='sm' autocomplete='none' value={null} open={slashOpen && slashKinds.length > 0} onChangeOpen={closeSlash} onChangeValue={pickSlash} className='docsInputField'>
      <Popover open={slashOpen && slashKinds.length === 0} placement='bottom-start' onChangeOpen={closeSlash}>
        <PopoverAnchor asChild>
          <ComboboxInput asChild>
            <TextArea
              ref={(element) => props.register(block.id, element)}
              rows={1}
              size='sm'
              wrap={block.type === 'code' ? 'off' : undefined}
              spellCheck={block.type !== 'code'}
              aria-label={inputLabels[block.type]}
              placeholder={props.placeholder}
              className='docsInput'
              data-type={block.type}
              data-bold={block.marks.bold || undefined}
              data-italic={block.marks.italic || undefined}
              data-code={block.marks.code || undefined}
              data-done={(block.type === 'todo' && block.checked) || undefined}
              value={block.text}
              onChange={(event) => props.onText(block, event.target.value, event.target.selectionStart)}
              onKeyDown={(event) => props.onKeyDown(block, event)}
              onSelect={onSelect}
            />
          </ComboboxInput>
        </PopoverAnchor>
        <PopoverContent className='docsPopover docsSlash'>
          <Text textStyle='body-sm' className='docsSlashEmpty'>No blocks match “{slash?.query}”</Text>
        </PopoverContent>
      </Popover>
      <ComboboxListbox aria-label='Insert a block' className='docsPopover docsSlash'>
        {slashKinds.map((kind, index) => (
          <ListboxOption key={kind.type} value={kind.type} autoFocus={index === 0} className='docsSlashOption'>
            <span className='docsSlashIcon'><Icon size='sm'>{kind.icon}</Icon></span>
            <span className='docsFindText'>
              <span className='docsEllipsis'>{kind.label}</span>
              <Text textStyle='caption' className='docsMuted docsEllipsis'>{kind.hint}</Text>
            </span>
          </ListboxOption>
        ))}
      </ComboboxListbox>
    </Combobox>
  );

  const content = () => {
    if (block.type === 'divider') return <Separator className='docsDivider' />;
    if (block.type === 'file') return <FileBlock block={block} onRetry={() => props.onRetryUpload(block.id)} />;

    if (block.type === 'todo') {
      return (
        <div className='docsRow'>
          <Checkbox size='sm' className='docsTodoCheck'>
            <CheckboxInput
              aria-label={block.text === '' ? 'Done' : `Done: ${block.text}`}
              checked={block.checked}
              onChange={(event) => props.onPatch(block.id, { checked: event.target.checked })}
            />
            <CheckboxIndicator>
              <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
            </CheckboxIndicator>
          </Checkbox>
          {input}
        </div>
      );
    }

    if (block.type === 'bullet') {
      return (
        <div className='docsRow'>
          <span className='docsBullet' aria-hidden='true' />
          {input}
        </div>
      );
    }

    if (block.type === 'callout') {
      return (
        <Alert variant='info' className='docsCallout'>
          <AlertIcon className='docsMuted'><LightbulbIcon /></AlertIcon>
          <AlertContent>{input}</AlertContent>
        </Alert>
      );
    }

    if (block.type === 'code') {
      return (
        <Code className='docsCodeBlock'>
          <Button size='sm' variant='secondary' appearance='transparent' className='docsCodeCopy' onClick={() => props.onCopy(block.text)}>
            <Icon size='xs'><CopyIcon /></Icon>
            Copy
          </Button>
          {input}
        </Code>
      );
    }

    if (block.type === 'toggle') {
      return (
        <Collapsible open={expanded} onChangeOpen={setExpanded}>
          <div className='docsRow'>
            <CollapsibleTrigger asChild>
              <Button square size='sm' variant='secondary' appearance='transparent' style={smallSquare} className='docsToggleTrigger' aria-label={expanded ? 'Hide details' : 'Show details'}>
                <Icon size='xs' className='docsDirectional'><ChevronRightIcon /></Icon>
              </Button>
            </CollapsibleTrigger>
            {input}
          </div>
          <CollapsibleContent>
            <TextArea
              rows={1}
              size='sm'
              aria-label='Toggle details'
              placeholder='Empty toggle. Write something inside.'
              className='docsInput docsToggleDetail'
              data-type='paragraph'
              value={block.detail}
              onChange={(event) => props.onPatch(block.id, { detail: event.target.value })}
            />
          </CollapsibleContent>
        </Collapsible>
      );
    }

    return input;
  };

  const showHandle = hovered || focused || menuOpen;
  const showFormat = focused && selected && text && block.type !== 'code';

  return (
    <div
      className='docsBlock'
      data-block={block.id}
      data-type={block.type}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={onBlur}
    >
      <div className='docsGutter'>
        {showHandle && (
          <Menu size='sm' placement='bottom-start' open={menuOpen} onChangeOpen={setMenuOpen}>
            <MenuTrigger asChild>
              <ButtonBase variant='secondary' appearance='transparent' className='docsHandle' aria-label={`Actions for ${inputLabels[block.type].toLowerCase()} block`}>
                <Icon size='sm'><GripVerticalIcon /></Icon>
              </ButtonBase>
            </MenuTrigger>
            <MenuContent className='docsMenu'>
              <BlockMenuItems
                block={block}
                first={props.first}
                last={props.last}
                onAction={(action) => props.onAction(block.id, action)}
                onTurnInto={(type) => props.onTurnInto(block.id, type)}
              />
            </MenuContent>
          </Menu>
        )}
      </div>
      <div className='docsBlockBody'>{content()}</div>
      {showFormat && (
        <FormatBar
          block={block}
          onTurnInto={(type) => props.onTurnInto(block.id, type)}
          onMarks={(marks: Marks) => props.onPatch(block.id, { marks })}
          onComment={() => props.onAction(block.id, 'comment')}
        />
      )}
      <div className='docsBlockAside'>
        {thread && (
          <CommentThread
            thread={thread}
            people={props.people}
            open={props.commentOpen}
            onChangeOpen={(open) => props.onChangeCommentOpen(block.id, open)}
            onReply={(reply) => props.onReply(block.id, reply)}
            onResolve={() => props.onResolve(block.id)}
          />
        )}
      </div>
    </div>
  );
}
