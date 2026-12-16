import { useState, type ReactElement, type SyntheticEvent } from 'react';
import { ContextMenu, ContextMenuTrigger, MenuContent } from '@vega-ui/react';
import type { Block, BlockType } from '../data';
import { BlockMenuItems, type BlockAction } from './BlockMenuItems';

interface BlockContextAreaProps {
  blocks: Block[]
  onAction: (id: string, action: BlockAction) => void
  onTurnInto: (id: string, type: BlockType) => void
  children: ReactElement
}

export function BlockContextArea({ blocks, onAction, onTurnInto, children }: BlockContextAreaProps) {
  const [targetId, setTargetId] = useState<string | null>(null);
  const index = blocks.findIndex((block) => block.id === targetId);
  const target = index === -1 ? blocks[0] : blocks[index];

  const remember = (event: SyntheticEvent) => {
    if (!(event.target instanceof Element)) return;
    const row = event.target.closest('[data-block]');
    if (row) setTargetId(row.getAttribute('data-block'));
  };

  return (
    <ContextMenu size='sm'>
      <ContextMenuTrigger asChild onPointerDown={remember} onContextMenu={remember} onFocus={remember}>
        {children}
      </ContextMenuTrigger>
      <MenuContent aria-label='Block actions' className='docsMenu'>
        {target && (
          <BlockMenuItems
            block={target}
            first={index <= 0}
            last={index === blocks.length - 1}
            onAction={(action) => onAction(target.id, action)}
            onTurnInto={(type) => onTurnInto(target.id, type)}
          />
        )}
      </MenuContent>
    </ContextMenu>
  );
}
