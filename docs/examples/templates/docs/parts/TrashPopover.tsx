import { useId, useState } from 'react';
import {
  Button,
  Icon,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Text,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@vega-ui/react';
import { RotateCcwIcon, Trash2Icon } from '@vega-ui/icons';
import { count, formatRelative, pageTitle, type PageMeta } from '../data';
import { CloseButton, PageGlyph } from './common';
import type { PageActions } from './types';

interface TrashPopoverProps {
  pages: PageMeta[]
  actions: PageActions
}

export function TrashPopover({ pages, actions }: TrashPopoverProps) {
  const titleId = useId();
  const trashed = pages.filter((item) => item.trashedAt !== null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  return (
    <Popover placement='top-start'>
      <PopoverTrigger asChild>
        <Button size='sm' variant='secondary' appearance='transparent' className='docsLink'>
          <Icon size='sm' className='docsMuted'><Trash2Icon /></Icon>
          <span className='docsEllipsis'>Trash</span>
          {trashed.length > 0 && <Text textStyle='caption' className='docsCount'>{count.format(trashed.length)}</Text>}
        </Button>
      </PopoverTrigger>
      <PopoverContent role='dialog' aria-labelledby={titleId} className='docsPopover docsTrash'>
        <div className='docsPopoverHead'>
          <Text id={titleId} textStyle='label'>Trash</Text>
          <PopoverClose asChild><CloseButton /></PopoverClose>
        </div>
        {trashed.length === 0 && (
          <div className='docsEmptyNote'>
            <Icon size='md' className='docsMuted'><Trash2Icon /></Icon>
            <Text textStyle='body-sm' className='docsMuted'>Trash is empty. Deleted pages stay here for 30 days.</Text>
          </div>
        )}
        {trashed.length > 0 && (
          <ul className='docsTrashList'>
            {trashed.map((item) => {
              const confirming = item.id === confirmingId;

              return (
                <li key={item.id} className='docsTrashRow'>
                  <PageGlyph icon={item.icon} />
                  <span className='docsTrashText'>
                    <Text textStyle='body-sm' className='docsEllipsis'>{pageTitle(item)}</Text>
                    <Text textStyle='caption' className='docsMuted'>
                      {confirming ? 'Can’t be undone' : `Deleted ${formatRelative(item.trashedAt ?? Date.now())}`}
                    </Text>
                  </span>
                  {confirming && (
                    <>
                      <Button size='sm' variant='secondary' appearance='transparent' autoFocus onClick={() => setConfirmingId(null)}>Cancel</Button>
                      <Button size='sm' variant='secondary' appearance='transparent' className='docsDanger' aria-label={`Delete ${pageTitle(item)} forever`} onClick={() => actions.destroy(item.id)}>
                        Delete
                      </Button>
                    </>
                  )}
                  {!confirming && (
                    <>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button square size='sm' variant='secondary' appearance='transparent' aria-label={`Restore ${pageTitle(item)}`} onClick={() => actions.restore(item.id)}>
                            <Icon size='sm'><RotateCcwIcon /></Icon>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent><Text textStyle='body-sm'>Restore</Text></TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button square size='sm' variant='secondary' appearance='transparent' className='docsDanger' aria-label={`Delete ${pageTitle(item)} forever`} onClick={() => setConfirmingId(item.id)}>
                            <Icon size='sm'><Trash2Icon /></Icon>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent><Text textStyle='body-sm'>Delete forever</Text></TooltipContent>
                      </Tooltip>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
