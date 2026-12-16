import type { ReactNode } from 'react';
import {
  Button,
  Icon,
  Kbd,
  KbdShortcut,
  Separator,
  Text,
  Toggle,
  ToggleGroup,
  ToggleGroupToggle,
  Toolbar,
  ToolbarItem,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@vega-ui/react';
import { BoldIcon, CodeIcon, Heading1Icon, Heading2Icon, Heading3Icon, ItalicIcon, MessageSquarePlusIcon, PilcrowIcon } from '@vega-ui/icons';
import type { Block, BlockType, Marks } from '../data';

interface FormatBarProps {
  block: Block
  onTurnInto: (type: BlockType) => void
  onMarks: (marks: Marks) => void
  onComment: () => void
}

const levels = [
  { value: 'paragraph', label: 'Text', icon: <PilcrowIcon /> },
  { value: 'heading1', label: 'Heading 1', icon: <Heading1Icon /> },
  { value: 'heading2', label: 'Heading 2', icon: <Heading2Icon /> },
  { value: 'heading3', label: 'Heading 3', icon: <Heading3Icon /> },
] as const;

const leveled = (type: BlockType) => levels.some((level) => level.value === type);

function Hint({ label, keys, children }: { label: string, keys?: string[], children: ReactNode }) {
  return (
    <Tooltip placement='top'>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent>
        <Text textStyle='body-sm' className='docsTooltipRow'>
          {label}
          {keys && (
            <KbdShortcut textStyle='caption' aria-hidden='true'>
              {keys.map((key) => <Kbd key={key}>{key}</Kbd>)}
            </KbdShortcut>
          )}
        </Text>
      </TooltipContent>
    </Tooltip>
  );
}

export function FormatBar({ block, onTurnInto, onMarks, onComment }: FormatBarProps) {
  const marks = block.marks;
  const toggle = (name: keyof Marks) => (pressed: boolean) => onMarks({ ...marks, [name]: pressed });

  return (
    <Toolbar aria-label='Block formatting' className='docsFormatBar'>
      {leveled(block.type) && (
        <>
          <ToggleGroup
            aria-label='Text style'
            size='sm'
            value={block.type}
            onChangeValue={(value) => {
              const level = levels.find((item) => item.value === value);
              if (level) onTurnInto(level.value);
            }}
          >
            {levels.map((level) => (
              <Hint key={level.value} label={level.label}>
                <ToggleGroupToggle value={level.value} square aria-label={level.label}>
                  <Icon>{level.icon}</Icon>
                </ToggleGroupToggle>
              </Hint>
            ))}
          </ToggleGroup>
          <Separator orientation='vertical' />
        </>
      )}
      <Hint label='Bold' keys={['⌘', 'B']}>
        <ToolbarItem asChild>
          <Toggle square size='sm' aria-label='Bold' aria-keyshortcuts='Meta+B' pressed={marks.bold} onChangePressed={toggle('bold')}>
            <Icon><BoldIcon /></Icon>
          </Toggle>
        </ToolbarItem>
      </Hint>
      <Hint label='Italic' keys={['⌘', 'I']}>
        <ToolbarItem asChild>
          <Toggle square size='sm' aria-label='Italic' aria-keyshortcuts='Meta+I' pressed={marks.italic} onChangePressed={toggle('italic')}>
            <Icon><ItalicIcon /></Icon>
          </Toggle>
        </ToolbarItem>
      </Hint>
      <Hint label='Code' keys={['⌘', 'E']}>
        <ToolbarItem asChild>
          <Toggle square size='sm' aria-label='Code' aria-keyshortcuts='Meta+E' pressed={marks.code} onChangePressed={toggle('code')}>
            <Icon><CodeIcon /></Icon>
          </Toggle>
        </ToolbarItem>
      </Hint>
      <Separator orientation='vertical' />
      <Hint label='Comment'>
        <ToolbarItem asChild>
          <Button square size='sm' variant='secondary' appearance='transparent' aria-label='Comment' onClick={onComment}>
            <Icon><MessageSquarePlusIcon /></Icon>
          </Button>
        </ToolbarItem>
      </Hint>
    </Toolbar>
  );
}
