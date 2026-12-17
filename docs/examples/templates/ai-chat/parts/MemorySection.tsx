import { useEffect, useId, useState } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Button,
  Heading,
  Icon,
  Skeleton,
  Spinner,
  Text,
} from '@vega-ui/react';
import { CircleAlertIcon, Trash2Icon } from '@vega-ui/icons';
import { formatCount, type Api, type Memory } from '../data';
import { Hint } from './Controls';
import { ResponsiveDialog, ResponsiveDialogClose, ResponsiveDialogContent, ResponsiveDialogTrigger } from './ResponsiveDialog';

type Load = { status: 'loading' } | { status: 'error' } | { status: 'ready', memories: Memory[] };

const skeletonRows = ['Works on the design system team and writes components.', 'Prefers short answers first, details after.', 'Ships every two weeks, on Tuesdays.'];

interface ForgetAllProps {
  api: Api
  count: number
  container: HTMLElement | null
  compact: boolean
  onForgotten: () => void
}

function ForgetAll({ api, count, container, compact, onForgotten }: ForgetAllProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const confirm = () => {
    setBusy(true);
    api.forgetAll(failed).then(
      () => {
        setBusy(false);
        setFailed(false);
        setOpen(false);
        onForgotten();
      },
      () => {
        setBusy(false);
        setFailed(true);
      },
    );
  };

  return (
    <ResponsiveDialog compact={compact} open={open} onChangeOpen={setOpen}>
      <ResponsiveDialogTrigger asChild>
        <Button type='button' size='sm' variant='secondary' appearance='transparent' className='aiChatDanger aiChatSettingControl'>Delete all…</Button>
      </ResponsiveDialogTrigger>
      <ResponsiveDialogContent container={container} aria-labelledby={`${id}-title`} aria-describedby={`${id}-text`} className='aiChatDialog aiChatConfirm'>
        <Heading id={`${id}-title`} as='h2' textStyle='title'>Delete all memories?</Heading>
        <Text id={`${id}-text`} asChild textStyle='body-sm' className='aiChatMuted'>
          <p>{`Vega forgets ${count === 1 ? 'the 1 thing' : `all ${formatCount.format(count)} things`} it remembers about you. Your chats stay. You can’t undo this.`}</p>
        </Text>
        {failed && (
          <Alert variant='error' textStyle='label' className='aiChatConfirmAlert'>
            <AlertIcon><CircleAlertIcon /></AlertIcon>
            <AlertContent>
              <Text>Couldn’t delete memories</Text>
              <Text textStyle='body-sm'>Nothing was deleted. Try again.</Text>
            </AlertContent>
          </Alert>
        )}
        <div className='aiChatDialogActions'>
          <ResponsiveDialogClose asChild>
            <Button type='button' size='sm' variant='secondary' appearance='ghost'>Cancel</Button>
          </ResponsiveDialogClose>
          <Button type='button' size='sm' className='aiChatDangerFill' disabled={busy} aria-busy={busy || undefined} onClick={confirm}>
            {busy && <Spinner size={1} variant='secondary' aria-hidden='true' />}
            {failed ? 'Retry' : 'Delete all'}
          </Button>
        </div>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}

interface MemoryListProps {
  api: Api
  container: HTMLElement | null
  compact: boolean
  enabled: boolean
  onNotify: (title: string, undo?: () => void) => void
}

export function MemoryList({ api, container, compact, enabled, onNotify }: MemoryListProps) {
  const [load, setLoad] = useState<Load>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    api.loadMemories().then(
      (memories) => {
        if (active) setLoad({ status: 'ready', memories });
      },
      () => {
        if (active) setLoad({ status: 'error' });
      },
    );

    return () => {
      active = false;
    };
  }, [api]);

  const retry = () => {
    setLoad({ status: 'loading' });
    api.loadMemories(true).then((memories) => setLoad({ status: 'ready', memories }), () => setLoad({ status: 'error' }));
  };

  if (load.status === 'loading') {
    return (
      <ul className='aiChatMemories' aria-busy='true' aria-label='Loading memories'>
        {skeletonRows.map((row) => (
          <li key={row} className='aiChatGroupItem aiChatMemory'>
            <Text textStyle='body-sm'><Skeleton>{row}</Skeleton></Text>
          </li>
        ))}
      </ul>
    );
  }

  if (load.status === 'error') {
    return (
      <Alert variant='error' textStyle='label' className='aiChatGroupItem'>
        <AlertIcon><CircleAlertIcon /></AlertIcon>
        <AlertContent>
          <Text>Couldn’t load memories</Text>
          <Text textStyle='body-sm'>They are still saved. Try loading them again.</Text>
          <Button type='button' size='sm' variant='secondary' appearance='ghost' className='aiChatHistoryRetry' onClick={retry}>Retry</Button>
        </AlertContent>
      </Alert>
    );
  }

  const memories = load.memories;

  const forget = (memory: Memory, index: number) => {
    setLoad({ status: 'ready', memories: memories.filter((item) => item.id !== memory.id) });
    onNotify('Memory deleted', () => setLoad((current) => {
      if (current.status !== 'ready') return current;

      return { status: 'ready', memories: [...current.memories.slice(0, index), memory, ...current.memories.slice(index)] };
    }));
  };

  const forgetAll = () => {
    setLoad({ status: 'ready', memories: [] });
    onNotify('All memories deleted');
  };

  if (memories.length === 0) {
    return (
      <div className='aiChatGroupItem aiChatMemoryEmpty'>
        <Text textStyle='label'>Nothing remembered yet</Text>
        <Text textStyle='body-sm' className='aiChatMuted'>
          {enabled ? 'As you chat, Vega saves details that help later. You can delete them here anytime.' : 'Turn memory on to let Vega save details that help later.'}
        </Text>
      </div>
    );
  }

  return (
    <>
      <div className='aiChatGroupItem aiChatSettingRow'>
        <Text textStyle='body-sm' className='aiChatMuted aiChatNumber'>{`${formatCount.format(memories.length)} ${memories.length === 1 ? 'memory' : 'memories'}`}</Text>
        <ForgetAll api={api} count={memories.length} container={container} compact={compact} onForgotten={forgetAll} />
      </div>
      <ul className='aiChatMemories' aria-label='Memories' data-disabled={enabled ? undefined : true}>
        {memories.map((memory, index) => (
          <li key={memory.id} className='aiChatGroupItem aiChatMemory'>
            <Text textStyle='body-sm' className='aiChatBreak' dir='auto'>{memory.text}</Text>
            <Hint label='Delete'>
              <Button type='button' square size='sm' variant='secondary' appearance='transparent' aria-label={`Delete memory: ${memory.text}`} className='aiChatMemoryDelete' onClick={() => forget(memory, index)}>
                <Icon size='sm'><Trash2Icon /></Icon>
              </Button>
            </Hint>
          </li>
        ))}
      </ul>
    </>
  );
}
