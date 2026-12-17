import { useEffect, useId, useState } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Button,
  Heading,
  HelperText,
  Icon,
  Label,
  Skeleton,
  Switch,
  SwitchIndicator,
  SwitchInput,
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { CircleAlertIcon, CopyIcon, InfoIcon } from '@vega-ui/icons';
import type { Api, Conversation } from '../data';
import { CloseButton } from './Controls';
import { ResponsiveDialog, ResponsiveDialogClose, ResponsiveDialogContent } from './ResponsiveDialog';

type LinkState = { status: 'loading' } | { status: 'error' } | { status: 'ready', link: string };

interface ShareFormProps {
  api: Api
  conversation: Conversation
  titleId: string
  onCopy: (link: string) => void
}

function ShareForm({ api, conversation, titleId, onCopy }: ShareFormProps) {
  const id = useId();
  const [state, setState] = useState<LinkState>({ status: 'loading' });
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    let active = true;
    api.createShareLink(conversation).then(
      (link) => {
        if (active) setState({ status: 'ready', link });
      },
      () => {
        if (active) setState({ status: 'error' });
      },
    );

    return () => {
      active = false;
    };
  }, [api, conversation]);

  const retry = () => {
    setState({ status: 'loading' });
    api.createShareLink(conversation, true).then((link) => setState({ status: 'ready', link }), () => setState({ status: 'error' }));
  };

  let field = (
    <div className='aiChatShareRow' aria-busy='true'>
      <Skeleton className='aiChatShareSkeleton' />
      <Button type='button' size='sm' disabled>
        <Icon size='sm'><CopyIcon /></Icon>
        Copy
      </Button>
    </div>
  );
  if (state.status === 'error') {
    field = (
      <Alert variant='error' appearance='surface' textStyle='label'>
        <AlertIcon><CircleAlertIcon /></AlertIcon>
        <AlertContent>
          <Text>Couldn’t create a link</Text>
          <Text textStyle='body-sm'>Nothing was shared. Try again in a moment.</Text>
          <Button size='sm' variant='secondary' appearance='ghost' className='aiChatHistoryRetry' onClick={retry}>Retry</Button>
        </AlertContent>
      </Alert>
    );
  }
  if (state.status === 'ready') {
    field = (
      <div className='aiChatShareRow'>
        <TextField size='sm' className='aiChatShareField'>
          <TextFieldInput
            id={`${id}-link`}
            dir='ltr'
            readOnly
            disabled={!enabled}
            value={state.link}
            aria-describedby={`${id}-link-hint`}
            onFocus={(event) => event.currentTarget.select()}
          />
        </TextField>
        <Button type='button' size='sm' disabled={!enabled} onClick={() => onCopy(state.link)}>
          <Icon size='sm'><CopyIcon /></Icon>
          Copy
        </Button>
      </div>
    );
  }

  return (
    <div className='aiChatDialogForm'>
      <div className='aiChatDialogHeader'>
        <Heading id={titleId} as='h2' textStyle='title'>Share chat</Heading>
        <ResponsiveDialogClose asChild>
          <CloseButton label='Close' />
        </ResponsiveDialogClose>
      </div>
      <div className='aiChatSettingField'>
        <Label htmlFor={`${id}-link`}>Link</Label>
        {field}
        {state.status === 'ready' && (
          <HelperText id={`${id}-link-hint`}>{enabled ? 'Anyone with this link can read the chat.' : 'The link is turned off. Only you can open this chat.'}</HelperText>
        )}
      </div>
      <div className='aiChatSettingRow'>
        <div className='aiChatSettingText'>
          <Label htmlFor={`${id}-public`}>Anyone with the link can view</Label>
          <Text id={`${id}-public-hint`} textStyle='body-sm' className='aiChatMuted'>Turn it off to stop sharing. The link stops working.</Text>
        </div>
        <Switch size='sm' className='aiChatSettingControl'>
          <SwitchInput id={`${id}-public`} checked={enabled} disabled={state.status !== 'ready'} aria-describedby={`${id}-public-hint`} onChange={(event) => setEnabled(event.currentTarget.checked)} />
          <SwitchIndicator />
        </Switch>
      </div>
      <div className='aiChatShareNote'>
        <Icon size='sm' className='aiChatMuted'><InfoIcon /></Icon>
        <Text textStyle='body-sm' className='aiChatMuted'>Messages you send after creating the link aren’t shared. Share again to include them.</Text>
      </div>
    </div>
  );
}

interface ShareDialogProps {
  api: Api
  container: HTMLElement | null
  compact: boolean
  conversation: Conversation | null
  onClose: () => void
  onCopy: (link: string) => void
}

export function ShareDialog({ api, container, compact, conversation, onClose, onCopy }: ShareDialogProps) {
  const titleId = useId();
  const [last, setLast] = useState(conversation);
  if (conversation && conversation !== last) setLast(conversation);
  const shown = conversation ?? last;

  return (
    <ResponsiveDialog compact={compact} open={conversation !== null} onChangeOpen={(open) => !open && onClose()}>
      <ResponsiveDialogContent container={container} aria-labelledby={titleId} className='aiChatDialog aiChatShareDialog'>
        {shown && <ShareForm api={api} conversation={shown} titleId={titleId} onCopy={onCopy} />}
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
