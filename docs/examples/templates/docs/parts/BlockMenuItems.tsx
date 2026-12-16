import {
  Icon,
  Kbd,
  KbdShortcut,
  MenuContent,
  MenuItem,
  MenuSubmenu,
  MenuSubmenuTrigger,
  Separator,
} from '@vega-ui/react';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CheckIcon,
  ChevronRightIcon,
  CopyPlusIcon,
  MessageSquarePlusIcon,
  Repeat2Icon,
  Trash2Icon,
} from '@vega-ui/icons';
import { isTextBlock, type Block, type BlockType } from '../data';
import { textKinds } from './blockKinds';

export type BlockAction = 'comment' | 'duplicate' | 'up' | 'down' | 'delete';

interface BlockMenuItemsProps {
  block: Block
  first: boolean
  last: boolean
  onAction: (action: BlockAction) => void
  onTurnInto: (type: BlockType) => void
}

export function BlockMenuItems({ block, first, last, onAction, onTurnInto }: BlockMenuItemsProps) {
  return (
    <>
      <MenuSubmenu>
        <MenuSubmenuTrigger disabled={!isTextBlock(block.type)}>
          <Icon size='sm' className='docsMuted'><Repeat2Icon /></Icon>
          Turn into
          <Icon size='xs' className='docsMuted docsMenuEnd docsDirectional'><ChevronRightIcon /></Icon>
        </MenuSubmenuTrigger>
        <MenuContent className='docsMenu'>
          {textKinds.map((kind) => (
            <MenuItem key={kind.type} label={kind.label} onClick={() => onTurnInto(kind.type)}>
              <Icon size='sm' className='docsMuted'>{kind.icon}</Icon>
              {kind.label}
              {kind.type === block.type && <Icon size='xs' className='docsMenuEnd'><CheckIcon /></Icon>}
            </MenuItem>
          ))}
        </MenuContent>
      </MenuSubmenu>
      <MenuItem onClick={() => onAction('comment')}>
        <Icon size='sm' className='docsMuted'><MessageSquarePlusIcon /></Icon>
        Comment
      </MenuItem>
      <MenuItem aria-keyshortcuts='Meta+D' onClick={() => onAction('duplicate')}>
        <Icon size='sm' className='docsMuted'><CopyPlusIcon /></Icon>
        Duplicate
        <KbdShortcut textStyle='caption' aria-hidden='true' className='docsMenuEnd'><Kbd>⌘</Kbd><Kbd>D</Kbd></KbdShortcut>
      </MenuItem>
      <MenuItem disabled={first} onClick={() => onAction('up')}>
        <Icon size='sm' className='docsMuted'><ArrowUpIcon /></Icon>
        Move up
      </MenuItem>
      <MenuItem disabled={last} onClick={() => onAction('down')}>
        <Icon size='sm' className='docsMuted'><ArrowDownIcon /></Icon>
        Move down
      </MenuItem>
      <Separator />
      <MenuItem className='docsDanger' onClick={() => onAction('delete')}>
        <Icon size='sm'><Trash2Icon /></Icon>
        Delete
      </MenuItem>
    </>
  );
}
