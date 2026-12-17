import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Alert, AlertContent, AlertIcon, Button, Separator, Skeleton, Text, TextArea } from '@vega-ui/react';
import { CircleAlertIcon } from '@vega-ui/icons';
import { pageTitle, type Block, type DocsApi, type PageDoc, type PageMeta, type Person } from '../data';
import { Editor } from '../parts/Editor';
import { PageHeader, type SaveState } from '../parts/PageHeader';
import { PageSkeleton } from '../parts/PageSkeleton';
import { Properties } from '../parts/Properties';
import { ShareDialog } from '../parts/ShareDialog';
import { VersionHistory } from '../parts/VersionHistory';
import type { Notify, PageActions } from '../parts/types';

interface PageScreenProps {
  api: DocsApi
  cache: Map<string, PageDoc>
  pageId: string
  pages: PageMeta[]
  people: Person[]
  meId: string
  actions: PageActions
  notify: Notify
  container: HTMLElement | null
  compact: boolean
  onOpenNav: () => void
}

export function PageScreen({ api, cache, pageId, pages, people, meId, actions, notify, container, compact, onOpenNav }: PageScreenProps) {
  const [doc, setDoc] = useState<PageDoc | null>(() => cache.get(pageId) ?? null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [revision, setRevision] = useState(0);
  const [save, setSave] = useState<SaveState>('saved');
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [fullWidth, setFullWidth] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const saveRun = useRef(0);
  const article = useRef<HTMLElement>(null);
  const meta = pages.find((item) => item.id === pageId);
  const hasDoc = doc !== null;

  useEffect(() => {
    if (hasDoc) return;
    let active = true;
    api.loadPage(pageId, attempt).then(
      (loaded) => {
        if (!active) return;
        cache.set(pageId, loaded);
        setDoc(loaded);
      },
      () => {
        if (active) setFailed(true);
      },
    );

    return () => {
      active = false;
    };
  }, [api, cache, pageId, attempt, hasDoc]);

  useEffect(() => {
    if (revision === 0 || doc === null) return;
    cache.set(doc.id, doc);
    const timer = setTimeout(() => {
      saveRun.current += 1;
      const run = saveRun.current;
      api.savePage(doc).then(
        (at) => {
          if (run !== saveRun.current) return;
          setSave('saved');
          setSavedAt(at);
        },
        () => {
          if (run === saveRun.current) setSave('failed');
        },
      );
    }, 700);

    return () => clearTimeout(timer);
  }, [api, cache, doc, revision]);

  const change = (update: (current: PageDoc) => PageDoc) => {
    setDoc((current) => (current === null ? current : update(current)));
    setRevision((current) => current + 1);
    setSave('saving');
  };

  const retrySave = () => {
    if (doc === null) return;
    setSave('saving');
    saveRun.current += 1;
    const run = saveRun.current;
    api.savePage(doc).then(
      (at) => {
        if (run !== saveRun.current) return;
        setSave('saved');
        setSavedAt(at);
      },
      () => {
        if (run === saveRun.current) setSave('failed');
      },
    );
  };

  const retryLoad = () => {
    setFailed(false);
    setAttempt((current) => current + 1);
  };

  const onTitleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    article.current?.querySelector<HTMLTextAreaElement>('.docsBlocks textarea')?.focus();
  };

  const applyTemplate = (title: string, blocks: Block[]) => {
    change((current) => ({ ...current, blocks }));
    if (meta && meta.title === '') actions.rename(pageId, title);
  };

  const title = pageTitle(meta);

  return (
    <main className='docsMain' data-full-width={fullWidth || undefined}>
      <PageHeader
        pageId={pageId}
        pages={pages}
        people={people}
        viewers={doc?.viewers ?? []}
        ready={doc !== null && meta !== undefined}
        save={save}
        onRetrySave={retrySave}
        fullWidth={fullWidth}
        onChangeFullWidth={setFullWidth}
        onShare={() => setShareOpen(true)}
        onHistory={() => setHistoryOpen(true)}
        onOpenNav={onOpenNav}
        actions={actions}
        notify={notify}
      />
      <div className='docsScroll'>
        {failed && (
          <div className='docsArticle'>
            <Alert variant='error' className='docsPageError'>
              <AlertIcon><CircleAlertIcon /></AlertIcon>
              <AlertContent>
                <Text textStyle='label'>Couldn’t load this page</Text>
                <Text textStyle='body-sm'>The server didn’t answer in time. Your other pages are fine.</Text>
                <Button size='sm' variant='secondary' appearance='ghost' className='docsAlertAction' onClick={retryLoad}>Retry</Button>
              </AlertContent>
            </Alert>
          </div>
        )}
        {!failed && doc === null && <PageSkeleton />}
        {doc !== null && (
          <article className='docsArticle' ref={article} aria-label={title}>
            {meta && (
              <TextArea
                rows={1}
                aria-label='Page title'
                placeholder='Untitled'
                className='docsTitle'
                value={meta.title}
                onChange={(event) => actions.rename(pageId, event.target.value.replace(/\n/g, ' '))}
                onKeyDown={onTitleKeyDown}
              />
            )}
            {!meta && <Text textStyle='heading-lg' className='docsTitleSkeleton'><Skeleton>Page title</Skeleton></Text>}
            <Properties
              doc={doc}
              people={people}
              editedAt={savedAt ?? doc.editedAt}
              editedBy={savedAt === null ? doc.editedBy : meId}
              notify={notify}
              onChange={(update) => change((current) => ({ ...current, ...update(current) }))}
            />
            <Separator className='docsPropsSeparator' />
            <Editor
              doc={doc}
              people={people}
              meId={meId}
              onChange={change}
              uploadFails={api.uploadFails}
              notify={notify}
              onApplyTemplate={applyTemplate}
            />
          </article>
        )}
      </div>
      {doc !== null && (
        <>
          <ShareDialog
            open={shareOpen}
            onChangeOpen={setShareOpen}
            api={api}
            pageId={pageId}
            title={title}
            people={people}
            meId={meId}
            notify={notify}
            container={container}
            compact={compact}
          />
          <VersionHistory
            open={historyOpen}
            onChangeOpen={setHistoryOpen}
            api={api}
            pageId={pageId}
            title={title}
            people={people}
            notify={notify}
            container={container}
            compact={compact}
            onRestore={(blocks) => change((current) => ({ ...current, blocks: structuredClone(blocks) }))}
          />
        </>
      )}
    </main>
  );
}
