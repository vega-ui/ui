import { useId, useState, type FormEvent } from 'react';
import {
  Button,
  Heading,
  Icon,
  Label,
  Text,
  TextField,
  TextFieldInput,
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemLabel,
  TreeItemTrigger,
} from '@vega-ui/react';
import { ChevronRightIcon, HouseIcon } from '@vega-ui/icons';
import { ancestorsOf, childrenByParent, descendantsOf, pageTitle, type PageMeta } from '../data';
import { CloseButton, PageGlyph } from './common';
import { ResponsiveDialog, ResponsiveDialogClose, ResponsiveDialogContent } from './ResponsiveDialog';

interface DialogProps {
  open: boolean
  onChangeOpen: (open: boolean) => void
  page: PageMeta
  container: HTMLElement | null
  compact: boolean
}

const TOP = 'top-level';

export function RenameDialog({ open, onChangeOpen, page, container, compact, onRename }: DialogProps & { onRename: (title: string) => void }) {
  const titleId = useId();
  const inputId = useId();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    const title = String(new FormData(event.currentTarget).get('title') ?? '').trim();
    onRename(title);
  };

  return (
    <ResponsiveDialog compact={compact} open={open} onChangeOpen={onChangeOpen}>
      <ResponsiveDialogContent container={container} aria-labelledby={titleId} className='docsDialog docsDialogSmall'>
        <div className='docsDialogHead'>
          <Heading id={titleId} as='h2' textStyle='title'>Rename page</Heading>
          <ResponsiveDialogClose asChild><CloseButton /></ResponsiveDialogClose>
        </div>
        <form method='dialog' className='docsDialogForm' onSubmit={submit}>
          <div className='docsField'>
            <Label htmlFor={inputId}>Title</Label>
            <TextField size='sm'>
              <TextFieldInput id={inputId} name='title' defaultValue={page.title} placeholder='Untitled' autoFocus />
            </TextField>
          </div>
          <div className='docsDialogActions'>
            <ResponsiveDialogClose asChild><Button size='sm' variant='secondary' appearance='ghost'>Cancel</Button></ResponsiveDialogClose>
            <Button type='submit' value='save' size='sm'>Rename</Button>
          </div>
        </form>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}

interface DestinationProps {
  page: PageMeta
  tree: Map<string | null, PageMeta[]>
  excluded: Set<string>
}

function Destination({ page, tree, excluded }: DestinationProps) {
  const children = (tree.get(page.id) ?? []).filter((child) => !excluded.has(child.id));

  return (
    <TreeItem value={page.id} label={pageTitle(page)}>
      <TreeItemLabel className='docsTreeRow'>
        {children.length > 0 && (
          <TreeItemTrigger>
            <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
          </TreeItemTrigger>
        )}
        <PageGlyph icon={page.icon} />
        <span className='docsEllipsis'>{pageTitle(page)}</span>
      </TreeItemLabel>
      {children.length > 0 && (
        <TreeGroup>
          {children.map((child) => <Destination key={child.id} page={child} tree={tree} excluded={excluded} />)}
        </TreeGroup>
      )}
    </TreeItem>
  );
}

export function MoveDialog({ open, onChangeOpen, page, pages, container, compact, onMove }: DialogProps & { pages: PageMeta[], onMove: (parentId: string | null) => void }) {
  const titleId = useId();
  const [destination, setDestination] = useState<string | null>(null);
  const tree = childrenByParent(pages);
  const excluded = descendantsOf(pages, page.id);
  const roots = (tree.get(null) ?? []).filter((item) => !excluded.has(item.id));
  const currentParent = page.parentId ?? TOP;
  const unchanged = destination === null || destination === currentParent;

  const submit = () => {
    if (unchanged) return;
    onMove(destination === TOP ? null : destination);
  };

  return (
    <ResponsiveDialog compact={compact} open={open} onChangeOpen={onChangeOpen}>
      <ResponsiveDialogContent container={container} aria-labelledby={titleId} className='docsDialog'>
        <div className='docsDialogHead'>
          <div className='docsDialogTitle'>
            <Heading id={titleId} as='h2' textStyle='title'>Move page</Heading>
            <Text textStyle='body-sm' className='docsMuted docsEllipsis'>{pageTitle(page)}</Text>
          </div>
          <ResponsiveDialogClose asChild><CloseButton /></ResponsiveDialogClose>
        </div>
        <Tree
          aria-labelledby={titleId}
          size='sm'
          className='docsTree docsMoveTree'
          value={destination ?? currentParent}
          onChangeValue={setDestination}
          defaultExpanded={ancestorsOf(pages, page.id).map((item) => item.id)}
        >
          <TreeItem value={TOP} label='Top level'>
            <TreeItemLabel className='docsTreeRow'>
              <Icon size='sm' aria-hidden='true' className='docsPageGlyph'><HouseIcon /></Icon>
              <span>Top level</span>
            </TreeItemLabel>
          </TreeItem>
          {roots.map((item) => <Destination key={item.id} page={item} tree={tree} excluded={excluded} />)}
        </Tree>
        <form method='dialog' className='docsDialogActions' onSubmit={submit}>
          <ResponsiveDialogClose asChild><Button size='sm' variant='secondary' appearance='ghost'>Cancel</Button></ResponsiveDialogClose>
          <Button type='submit' value='move' size='sm' disabled={unchanged}>Move here</Button>
        </form>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
