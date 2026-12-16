import { useEffect, useId, useState } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Attachment,
  AttachmentThumbnail,
  Button,
  Code,
  Heading,
  Icon,
  Listbox,
  ListboxOption,
  Separator,
  Sheet,
  SheetClose,
  SheetContent,
  SheetHandle,
  Skeleton,
  Text,
} from '@vega-ui/react';
import { CircleAlertIcon, FileTextIcon, HistoryIcon, RotateCcwIcon } from '@vega-ui/icons';
import { count, formatDateTime, formatRelative, type Block, type DocsApi, type Person, type Version } from '../data';
import { CloseButton, PersonAvatar } from './common';
import { ResponsiveDialog, ResponsiveDialogClose, ResponsiveDialogContent } from './ResponsiveDialog';
import type { Notify } from './types';

interface VersionHistoryProps {
  open: boolean
  onChangeOpen: (open: boolean) => void
  api: DocsApi
  pageId: string
  title: string
  people: Person[]
  notify: Notify
  container: HTMLElement | null
  compact: boolean
  onRestore: (blocks: Block[]) => void
}

const previewStyle: Partial<Record<Block['type'], 'heading' | 'heading-sm' | 'title-lg'>> = {
  heading1: 'heading',
  heading2: 'heading-sm',
  heading3: 'title-lg',
};

function PreviewBlock({ block }: { block: Block }) {
  const style = previewStyle[block.type];
  if (style) return <Text textStyle={style} className='docsPreviewText'>{block.text}</Text>;
  if (block.type === 'divider') return <Separator />;
  if (block.type === 'code') return <Code textStyle='body-sm' className='docsPreviewCode'>{block.text}</Code>;

  if (block.type === 'file' && block.file) {
    return (
      <Attachment className='docsFile'>
        <AttachmentThumbnail><Icon><FileTextIcon /></Icon></AttachmentThumbnail>
        <Text textStyle='body-sm' className='docsEllipsis'>{block.file.name}</Text>
      </Attachment>
    );
  }

  return (
    <Text textStyle='body' className='docsPreviewText' data-type={block.type} data-done={(block.type === 'todo' && block.checked) || undefined}>
      {block.text}
    </Text>
  );
}

function HistoryBody({ api, pageId, title, people, notify, container, compact, onRestore, onDone }: Omit<VersionHistoryProps, 'open' | 'onChangeOpen'> & { onDone: () => void }) {
  const confirmTitleId = useId();
  const [versions, setVersions] = useState<Version[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    let active = true;
    api.loadVersions(pageId, attempt).then(
      (list) => {
        if (!active) return;
        setVersions(list);
        setSelectedId(list[0]?.id ?? null);
      },
      () => {
        if (active) setFailed(true);
      },
    );

    return () => {
      active = false;
    };
  }, [api, pageId, attempt]);

  const selected = versions?.find((version) => version.id === selectedId);
  const author = people.find((person) => person.id === selected?.authorId);

  if (failed) {
    return (
      <Alert variant='error' textStyle='body-sm' className='docsHistoryState'>
        <AlertIcon><CircleAlertIcon /></AlertIcon>
        <AlertContent>
          <Text textStyle='label'>Couldn’t load version history</Text>
          <Text textStyle='body-sm'>The versions are safe. Try loading them again.</Text>
          <Button size='sm' variant='secondary' appearance='ghost' className='docsAlertAction' onClick={() => {
            setFailed(false);
            setAttempt((current) => current + 1);
          }}>Retry</Button>
        </AlertContent>
      </Alert>
    );
  }

  if (versions !== null && versions.length === 0) {
    return (
      <div className='docsEmptyState docsHistoryState'>
        <Icon size='lg' className='docsMuted'><HistoryIcon /></Icon>
        <Text textStyle='label'>No earlier versions yet</Text>
        <Text textStyle='body-sm' className='docsMuted'>A version is saved every time you pause editing. Come back after a few changes.</Text>
      </div>
    );
  }

  const restore = () => {
    if (!selected) return;
    onRestore(selected.blocks);
    notify({ text: `Restored the version from ${formatDateTime(selected.at)}` });
    onDone();
  };

  return (
    <div className='docsHistory'>
      <div className='docsHistoryList'>
        {versions === null && (
          <div className='docsHistorySkeleton' aria-hidden='true'>
            {[0, 1, 2, 3, 4].map((row) => (
              <div key={row} className='docsVersion'>
                <Skeleton className='docsAvatarSkeleton' />
                <span className='docsFindText'>
                  <Text textStyle='body-sm'><Skeleton>Dec 14, 3:20 PM</Skeleton></Text>
                  <Text textStyle='caption'><Skeleton>Author name · note</Skeleton></Text>
                </span>
              </div>
            ))}
          </div>
        )}
        {versions !== null && (
          <Listbox
            aria-label='Versions'
            size='sm'
            className='docsVersions'
            value={selectedId}
            onChangeValue={setSelectedId}
          >
            {versions.map((version, index) => {
              const by = people.find((person) => person.id === version.authorId);

              return (
                <ListboxOption key={version.id} value={version.id} label={formatDateTime(version.at)} className='docsVersion'>
                  <PersonAvatar person={by} size='xs' />
                  <span className='docsFindText'>
                    <span className='docsEllipsis'>{index === 0 ? 'Current version' : formatDateTime(version.at)}</span>
                    <Text textStyle='caption' className='docsVersionMeta docsEllipsis'>{by?.name ?? 'Former member'} · {version.note}</Text>
                  </span>
                </ListboxOption>
              );
            })}
          </Listbox>
        )}
      </div>
      <div className='docsHistoryPreview'>
        <div className='docsHistoryBar'>
          <span className='docsFindText'>
            {selected && <Text textStyle='label' className='docsEllipsis'>{formatDateTime(selected.at)}</Text>}
            {selected && <Text textStyle='caption' className='docsMuted docsEllipsis'>{author?.name ?? 'Former member'} · {formatRelative(selected.at)} · {count.format(selected.blocks.length)} blocks</Text>}
            {!selected && <Text textStyle='label'><Skeleton>Dec 14, 3:20 PM</Skeleton></Text>}
          </span>
          <Button size='sm' disabled={!selected || selected.id === versions?.[0]?.id} onClick={() => setConfirming(true)}>
            <Icon size='xs'><RotateCcwIcon /></Icon>
            Restore
          </Button>
        </div>
        <article className='docsHistoryPage' aria-label={selected ? `Preview of ${title}` : undefined} aria-busy={!selected || undefined}>
          {selected && <Heading as='h2' textStyle='heading-sm' className='docsPreviewText'>{title}</Heading>}
          {selected && selected.blocks.map((block) => <PreviewBlock key={block.id} block={block} />)}
          {!selected && [0, 1, 2, 3].map((row) => (
            <Text key={row} textStyle='body'><Skeleton>Line of text in the selected version of the page</Skeleton></Text>
          ))}
        </article>
      </div>
      <ResponsiveDialog compact={compact} open={confirming} onChangeOpen={setConfirming}>
        <ResponsiveDialogContent container={container} aria-labelledby={confirmTitleId} className='docsDialog docsDialogSmall'>
          <div className='docsDialogHead'>
            <Heading id={confirmTitleId} as='h2' textStyle='title'>Restore this version?</Heading>
            <ResponsiveDialogClose asChild><CloseButton /></ResponsiveDialogClose>
          </div>
          <Text textStyle='body-sm' className='docsMuted'>
            The page goes back to how it looked on {selected ? formatDateTime(selected.at) : ''}. The current text stays in the history, so you can undo this later.
          </Text>
          <form method='dialog' className='docsDialogActions' onSubmit={restore}>
            <ResponsiveDialogClose asChild><Button size='sm' variant='secondary' appearance='ghost'>Cancel</Button></ResponsiveDialogClose>
            <Button type='submit' size='sm'>Restore version</Button>
          </form>
        </ResponsiveDialogContent>
      </ResponsiveDialog>
    </div>
  );
}

export function VersionHistory({ open, onChangeOpen, ...props }: VersionHistoryProps) {
  const titleId = useId();

  return (
    <Sheet open={open} onChangeOpen={onChangeOpen}>
      <SheetContent container={props.container} aria-labelledby={titleId} className='docsHistorySheet'>
        <SheetHandle aria-label='Resize sheet' />
        <div className='docsSheetFrame'>
          <div className='docsDialogHead'>
            <Heading id={titleId} as='h2' textStyle='title'>Version history</Heading>
            <SheetClose asChild><CloseButton /></SheetClose>
          </div>
          {open && <HistoryBody {...props} onDone={() => onChangeOpen(false)} />}
        </div>
      </SheetContent>
    </Sheet>
  );
}
