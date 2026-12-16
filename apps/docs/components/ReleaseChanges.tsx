'use client';

import { useDeferredValue, useId, useState, type ReactNode } from 'react';
import {
  Badge,
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Heading,
  Icon,
  Text,
  TextField,
  TextFieldInput,
  Toggle,
  ToggleGroup,
  ToggleGroupToggle,
} from '@vega-ui/react';
import { Search } from '@vega-ui/icons';
import { ReleaseCopy } from './ReleaseCopy';
import { useDictionary, useLocale } from './LocaleProvider';
import section from './ReleaseSection.module.css';
import styles from './ReleaseChanges.module.css';

export const CHANGE_KINDS = ['new', 'changed', 'removed', 'fixed', 'look', 'internals'] as const;

export type ChangeKind = typeof CHANGE_KINDS[number];

export interface ReleaseChange {
  id: string
  kind: ChangeKind
  breaking: boolean
  areas: string[]
  title: string
  text: string
}

const SHOWN = 9;

const renderCode = (text: string): ReactNode[] => text.split('`').map((part, index) => index % 2 === 1 ? <code key={index}>{part}</code> : part);

const ChangeTile = ({ change, badge }: { change: ReleaseChange, badge: string }) => (
  <li className={`${styles.tile} ${section.reveal}`}>
    <div className={styles.meta}>
      <span data-text-style='caption' className={styles.areas}>{change.areas.join(' · ')}</span>
      {change.breaking && <Badge variant='warning' appearance='ghost'>{badge}</Badge>}
    </div>
    <Heading textStyle='title-sm' as='h4' className={styles.name}>{renderCode(change.title)}</Heading>
    <Text textStyle='body-sm' className={styles.text}>{renderCode(change.text)}</Text>
  </li>
);

export const ReleaseChanges = ({ changes, previous }: { changes: ReleaseChange[], previous: string | null }) => {
  const locale = useLocale();
  const t = useDictionary().release.changes;
  const id = useId();
  const [kind, setKind] = useState<string>('all');
  const [breaking, setBreaking] = useState(false);
  const [query, setQuery] = useState('');
  const deferred = useDeferredValue(query.trim().toLocaleLowerCase(locale));
  const [open, setOpen] = useState<string[]>([]);
  const format = new Intl.NumberFormat(locale);

  const matches = changes.filter((change) => {
    if (kind !== 'all' && change.kind !== kind) return false;
    if (breaking && !change.breaking) return false;
    if (!deferred) return true;

    return [change.title, change.text, ...change.areas].some((field) => field.toLocaleLowerCase(locale).includes(deferred));
  });
  const filtered = matches.length !== changes.length;

  return (
    <section id='changes' className={section.section} aria-labelledby={`${id}-title`}>
      <div className={section.header}>
        <Text textStyle='title-lg' className={`${section.eyebrow} ${section.reveal}`}>{t.eyebrow}</Text>
        <Heading textStyle='display' id={`${id}-title`} as='h2' className={`${section.title} ${section.shimmer}`}>{t.title.replace('{count}', format.format(changes.length))}</Heading>
      </div>
      <ReleaseCopy text={t.text.replace('{previous}', previous ?? '')} className={section.reveal} />
      <dl className={styles.counts}>
        {CHANGE_KINDS.map((entry) => (
          <div key={entry} className={`${section.stat} ${section.reveal}`}>
            <dt data-text-style='label' className={section.caption}>{t.kinds[entry]}</dt>
            <dd data-text-style='display' className={section.value}>{changes.filter((change) => change.kind === entry).length}</dd>
          </div>
        ))}
      </dl>
      <div className={styles.toolbar}>
        <ToggleGroup size='sm' aria-label={t.filter} value={kind} onChangeValue={(value) => setKind(value ?? 'all')} className={styles.kinds}>
          {['all', ...CHANGE_KINDS].map((entry) => (
            <ToggleGroupToggle key={entry} value={entry} className={styles.pill}>{entry === 'all' ? t.all : t.kinds[entry]}</ToggleGroupToggle>
          ))}
        </ToggleGroup>
        <div className={styles.side}>
          <Toggle size='sm' pressed={breaking} onChangePressed={setBreaking} className={styles.pill}>{t.breaking}</Toggle>
          <TextField size='sm' className={styles.search}>
            <Icon size='sm' className={styles.icon}><Search /></Icon>
            <TextFieldInput type='search' aria-label={t.search} placeholder={t.search} value={query} onChange={(event) => setQuery(event.target.value)} />
          </TextField>
        </div>
      </div>
      <Text textStyle='body-sm' className={styles.shown} aria-live='polite'>
        {filtered ? t.shown.replace('{shown}', format.format(matches.length)).replace('{total}', format.format(changes.length)) : ''}
      </Text>
      {matches.length === 0 && <Text textStyle='body-sm' className={styles.empty}>{t.empty}</Text>}
      <div className={styles.groups}>
        {CHANGE_KINDS.map((entry) => {
          const items = matches.filter((change) => change.kind === entry);
          if (items.length === 0) return null;

          const head = filtered ? items : items.slice(0, SHOWN);
          const rest = filtered ? [] : items.slice(SHOWN);
          const expanded = open.includes(entry);

          return (
            <section key={entry} className={styles.group} aria-labelledby={`${id}-${entry}`}>
              <Heading textStyle='heading-lg' id={`${id}-${entry}`} as='h3' className={styles.kind}>
                {t.kinds[entry]}
                <span className={styles.total}>{items.length}</span>
              </Heading>
              <ul className={styles.grid}>
                {head.map((change) => <ChangeTile key={change.id} change={change} badge={t.badge} />)}
              </ul>
              {rest.length > 0 && (
                <Collapsible open={expanded} onChangeOpen={(value) => setOpen(value ? [...open, entry] : open.filter((item) => item !== entry))}>
                  <CollapsibleContent>
                    <ul className={`${styles.grid} ${styles.rest}`}>
                      {rest.map((change) => <ChangeTile key={change.id} change={change} badge={t.badge} />)}
                    </ul>
                  </CollapsibleContent>
                  {!expanded && (
                    <CollapsibleTrigger asChild>
                      <Button size='sm' variant='secondary' appearance='ghost' className={`${styles.more} ${styles.pill}`}>
                        {t.more.replace('{count}', format.format(rest.length))}
                      </Button>
                    </CollapsibleTrigger>
                  )}
                </Collapsible>
              )}
            </section>
          );
        })}
      </div>
    </section>
  );
};
