import { useState, type MouseEvent, type ReactElement, type SyntheticEvent } from 'react';
import {
  Button,
  ContextMenu,
  ContextMenuTrigger,
  Icon,
  MenuContent,
  MenuItem,
  Separator,
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemLabel,
  TreeItemTrigger,
} from '@vega-ui/react';
import { ChevronRightIcon, CopyIcon, FolderInputIcon, PencilIcon, PlusIcon, StarIcon, StarOffIcon, Trash2Icon } from '@vega-ui/icons';
import { childrenByParent, pageTitle, type PageMeta } from '../data';
import { PageGlyph, smallSquare } from './common';
import { MoveDialog, RenameDialog } from './PageDialogs';
import type { PageActions } from './types';

interface PageTreeProps {
  pages: PageMeta[]
  currentId: string
  expanded: string[]
  onChangeExpanded: (expanded: string[]) => void
  actions: PageActions
  container: HTMLElement | null
  compact: boolean
}

interface ItemProps {
  page: PageMeta
  tree: Map<string | null, PageMeta[]>
  onAdd: (parentId: string) => void
}

const keepForAddButton = (event: MouseEvent<HTMLDivElement>) => {
  if (event.target instanceof Element && event.target.closest('.docsTreeAdd')) event.preventDefault();
};

function PageTreeItem({ page, tree, onAdd }: ItemProps) {
  const children = tree.get(page.id) ?? [];
  const title = pageTitle(page);

  return (
    <TreeItem value={page.id} label={title} data-page={page.id}>
      <TreeItemLabel className='docsTreeRow' onClick={keepForAddButton}>
        {children.length > 0 && (
          <TreeItemTrigger>
            <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
          </TreeItemTrigger>
        )}
        <PageGlyph icon={page.icon} />
        <span className='docsEllipsis docsTreeTitle'>{title}</span>
        <Button
          square
          size='sm'
          tabIndex={-1}
          variant='secondary'
          appearance='transparent'
          className='docsTreeAdd'
          style={smallSquare}
          aria-label={`Add a page inside ${title}`}
          onClick={() => onAdd(page.id)}
        >
          <Icon size='xs'><PlusIcon /></Icon>
        </Button>
      </TreeItemLabel>
      {children.length > 0 && (
        <TreeGroup>
          {children.map((child) => <PageTreeItem key={child.id} page={child} tree={tree} onAdd={onAdd} />)}
        </TreeGroup>
      )}
    </TreeItem>
  );
}

interface TreeAreaProps {
  pages: PageMeta[]
  actions: PageActions
  container: HTMLElement | null
  compact: boolean
  children: ReactElement
}

function TreeContextArea({ pages, actions, container, compact, children }: TreeAreaProps) {
  const [targetId, setTargetId] = useState<string | null>(null);
  const [dialog, setDialog] = useState<'rename' | 'move' | null>(null);
  const target = pages.find((item) => item.id === targetId);

  const remember = (event: SyntheticEvent) => {
    if (!(event.target instanceof Element)) return;
    const row = event.target.closest('[data-page]');
    if (row) setTargetId(row.getAttribute('data-page'));
  };

  const run = (action: (id: string) => void) => () => {
    if (target) action(target.id);
  };

  return (
    <>
      <ContextMenu size='sm'>
        <ContextMenuTrigger asChild onPointerDown={remember} onContextMenu={remember} onFocus={remember}>
          {children}
        </ContextMenuTrigger>
        <MenuContent aria-label={target ? `Actions for ${pageTitle(target)}` : 'Page actions'} className='docsMenu'>
          <MenuItem onClick={run(actions.add)}>
            <Icon size='sm' className='docsMuted'><PlusIcon /></Icon>
            Add a page inside
          </MenuItem>
          <MenuItem onClick={() => setDialog('rename')}>
            <Icon size='sm' className='docsMuted'><PencilIcon /></Icon>
            Rename
          </MenuItem>
          <MenuItem onClick={run(actions.duplicate)}>
            <Icon size='sm' className='docsMuted'><CopyIcon /></Icon>
            Duplicate
          </MenuItem>
          <MenuItem onClick={() => setDialog('move')}>
            <Icon size='sm' className='docsMuted'><FolderInputIcon /></Icon>
            Move to…
          </MenuItem>
          <MenuItem onClick={run(actions.toggleFavorite)}>
            <Icon size='sm' className='docsMuted'>{target?.favorite ? <StarOffIcon /> : <StarIcon />}</Icon>
            {target?.favorite ? 'Remove from favorites' : 'Add to favorites'}
          </MenuItem>
          <Separator />
          <MenuItem className='docsDanger' onClick={run(actions.trash)}>
            <Icon size='sm'><Trash2Icon /></Icon>
            Delete
          </MenuItem>
        </MenuContent>
      </ContextMenu>
      {target && (
        <>
          <RenameDialog
            open={dialog === 'rename'}
            onChangeOpen={(open) => setDialog(open ? 'rename' : null)}
            page={target}
            container={container}
            compact={compact}
            onRename={(title) => actions.rename(target.id, title)}
          />
          <MoveDialog
            open={dialog === 'move'}
            onChangeOpen={(open) => setDialog(open ? 'move' : null)}
            page={target}
            pages={pages}
            container={container}
            compact={compact}
            onMove={(parentId) => actions.move(target.id, parentId)}
          />
        </>
      )}
    </>
  );
}

export function PageTree({ pages, currentId, expanded, onChangeExpanded, actions, container, compact }: PageTreeProps) {
  const tree = childrenByParent(pages);
  const roots = tree.get(null) ?? [];

  return (
    <TreeContextArea pages={pages} actions={actions} container={container} compact={compact}>
      <Tree
        aria-label='Pages'
        size='sm'
        className='docsTree'
        value={currentId}
        onChangeValue={(value) => {
          if (value !== null) actions.open(value);
        }}
        expanded={expanded}
        onChangeExpanded={onChangeExpanded}
      >
        {roots.map((item) => <PageTreeItem key={item.id} page={item} tree={tree} onAdd={actions.add} />)}
      </Tree>
    </TreeContextArea>
  );
}
