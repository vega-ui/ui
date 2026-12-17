import { useId, type ReactElement } from 'react';
import { Button, Icon, Spinner, Text, Toast, ToastClose, ToastRegion, createToastQueue, useToastContext } from '@vega-ui/react';
import { CircleAlertIcon, CircleCheckIcon, InfoIcon } from '@vega-ui/icons';
import { useConsole, type Notice, type NoticeTone } from '../lib/context';
import { CloseButton } from './common';

export const createNotices = () => createToastQueue<Notice>();

export type Notices = ReturnType<typeof createNotices>;

const toneIcons: Record<Exclude<NoticeTone, 'loading'>, ReactElement> = {
  success: <CircleCheckIcon />,
  error: <CircleAlertIcon />,
  info: <InfoIcon />,
};

function NoticeIcon({ tone }: { tone: NoticeTone }) {
  if (tone === 'loading') {
    return <span aria-hidden='true' className='cloudConsoleToastIcon'><Spinner size={3} /></span>;
  }

  return (
    <span aria-hidden='true' className='cloudConsoleToastIcon' data-tone={tone}>
      <Icon size='sm'>{toneIcons[tone]}</Icon>
    </span>
  );
}

function NoticeToast() {
  const { content } = useToastContext<Notice>();
  const titleId = useId();

  return (
    <Toast aria-labelledby={titleId} className='cloudConsoleToast'>
      <NoticeIcon tone={content.tone} />
      <div className='cloudConsoleToastText'>
        <Text id={titleId} textStyle='label'>{content.title}</Text>
        {content.description && <Text textStyle='body-sm' className='cloudConsoleMuted'>{content.description}</Text>}
      </div>
      {content.action && (
        <ToastClose asChild onClick={content.action.onAction}>
          <Button size='sm' variant='primary' appearance='ghost'>{content.action.label}</Button>
        </ToastClose>
      )}
      <ToastClose asChild>
        <CloseButton label='Dismiss' />
      </ToastClose>
    </Toast>
  );
}

export function NoticeRegion({ queue }: { queue: Notices }) {
  const { root } = useConsole();
  return (
    <ToastRegion container={root} queue={queue} aria-label='Notifications' placement='bottom-end' className='cloudConsoleNotices'>
      <NoticeToast />
    </ToastRegion>
  );
}
