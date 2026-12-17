import { useId, useState, type KeyboardEvent } from 'react';
import {
  Icon,
  Kbd,
  KbdShortcut,
  Option,
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { SearchIcon } from '@vega-ui/icons';
import { ancestorsOf, count, pageTitle, type PageMeta } from '../data';
import { PageGlyph } from './common';
import { ResponsiveDialog, ResponsiveDialogContent } from './ResponsiveDialog';

interface QuickFindProps {
  open: boolean
  onChangeOpen: (open: boolean) => void
  pages: PageMeta[]
  recent: string[]
  onOpenPage: (id: string) => void
  container: HTMLElement | null
  compact: boolean
}

const LIMIT = 50;

const pathOf = (pages: PageMeta[], id: string) => ancestorsOf(pages, id).slice(0, -1).map((item) => pageTitle(item)).join(' / ');

function Results({ pages, recent, onOpenPage, onChangeOpen }: Omit<QuickFindProps, 'open' | 'container' | 'compact'>) {
  const listId = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const alive = pages.filter((item) => item.trashedAt === null);
  const needle = query.trim().toLowerCase();
  const recentPages = recent.map((id) => alive.find((item) => item.id === id)).filter((item) => item !== undefined);
  const matches = needle === '' ? recentPages : alive.filter((item) => pageTitle(item).toLowerCase().includes(needle));
  const shown = matches.slice(0, LIMIT);
  const activeIndex = Math.min(active, shown.length - 1);

  const choose = (id: string) => {
    onOpenPage(id);
    onChangeOpen(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (shown.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((activeIndex + 1) % shown.length);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((activeIndex - 1 + shown.length) % shown.length);
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      choose(shown[activeIndex].id);
    }
  };

  const optionId = (index: number) => `${listId}-${index}`;

  return (
    <>
      <TextField size='sm' className='docsFindField'>
        <Icon size='sm' aria-hidden='true' className='docsFindIcon'><SearchIcon /></Icon>
        <TextFieldInput
          aria-label='Search pages'
          placeholder='Search pages by title'
          role='combobox'
          aria-expanded='true'
          aria-controls={listId}
          aria-autocomplete='list'
          aria-activedescendant={shown.length > 0 ? optionId(activeIndex) : undefined}
          autoFocus
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
        />
      </TextField>
      <Text textStyle='caption' className='docsFindCaption' aria-live='polite'>
        {needle === '' && 'Recent pages'}
        {needle !== '' && matches.length > LIMIT && `Showing ${LIMIT} of ${count.format(matches.length)} pages — keep typing to narrow down`}
        {needle !== '' && matches.length <= LIMIT && `${count.format(matches.length)} ${matches.length === 1 ? 'page' : 'pages'}`}
      </Text>
      <div id={listId} role='listbox' aria-label='Pages' className='docsFindList'>
        {shown.map((item, index) => {
          const path = pathOf(pages, item.id);

          return (
            <Option
              key={item.id}
              id={optionId(index)}
              size='sm'
              active={index === activeIndex}
              className='docsFindOption'
              onPointerMove={() => setActive(index)}
              onClick={() => choose(item.id)}
            >
              <PageGlyph icon={item.icon} />
              <span className='docsFindText'>
                <span className='docsEllipsis'>{pageTitle(item)}</span>
                {path !== '' && <Text textStyle='caption' className='docsMuted docsEllipsis'>{path}</Text>}
              </span>
            </Option>
          );
        })}
        {shown.length === 0 && (
          <div className='docsEmptyNote'>
            <Text textStyle='body-sm' className='docsMuted'>
              {needle === '' ? 'Pages you open show up here.' : `No pages match “${query.trim()}”.`}
            </Text>
          </div>
        )}
      </div>
    </>
  );
}

export function QuickFind({ open, onChangeOpen, container, compact, ...props }: QuickFindProps) {
  return (
    <ResponsiveDialog compact={compact} open={open} onChangeOpen={onChangeOpen}>
      <ResponsiveDialogContent container={container} aria-label='Search' closedBy='any' className='docsDialog docsFind'>
        {open && <Results onChangeOpen={onChangeOpen} {...props} />}
        <div className='docsFindFooter' aria-hidden='true'>
          <span className='docsHint'>
            <KbdShortcut textStyle='caption'><Kbd>↑</Kbd><Kbd>↓</Kbd></KbdShortcut>
            <Text textStyle='caption'>Navigate</Text>
          </span>
          <span className='docsHint'>
            <KbdShortcut textStyle='caption'><Kbd>↵</Kbd></KbdShortcut>
            <Text textStyle='caption'>Open</Text>
          </span>
          <span className='docsHint'>
            <KbdShortcut textStyle='caption'><Kbd>esc</Kbd></KbdShortcut>
            <Text textStyle='caption'>Close</Text>
          </span>
          <span className='docsHint docsHintEnd'>
            <KbdShortcut textStyle='caption'><Kbd>⌘</Kbd><Kbd>P</Kbd></KbdShortcut>
            <Text textStyle='caption'>Search from anywhere</Text>
          </span>
        </div>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
