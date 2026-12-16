import { useId, type ReactElement } from 'react';
import { Button, Icon, Spinner, Text, Toast, ToastClose, ToastRegion, createToastQueue, useToastContext } from '@vega-ui/react';
import { CircleAlertIcon, CircleCheckIcon } from '@vega-ui/icons';
import { CloseButton } from './CloseButton';

type Tone = 'success' | 'error' | 'loading';

export interface Notice {
  title: string
  description?: string
  tone: Tone
  action?: { label: string, onAction(): void }
}

export const createNotices = () => createToastQueue<Notice>();

export type Notices = ReturnType<typeof createNotices>;

const toneIcons: Record<Exclude<Tone, 'loading'>, ReactElement> = {
  success: <CircleCheckIcon />,
  error: <CircleAlertIcon />,
};

function NoticeIcon({ tone }: { tone: Tone }) {
  if (tone === 'loading') {
    return <span aria-hidden='true' className='dataConsoleToastIcon'><Spinner size={3} /></span>;
  }

  return (
    <span aria-hidden='true' className='dataConsoleToastIcon' data-tone={tone}>
      <Icon size='sm'>{toneIcons[tone]}</Icon>
    </span>
  );
}

function NoticeToast() {
  const { content } = useToastContext<Notice>();
  const titleId = useId();

  return (
    <Toast aria-labelledby={titleId} className='dataConsoleToast'>
      <NoticeIcon tone={content.tone} />
      <div className='dataConsoleToastText'>
        <Text id={titleId} textStyle='label'>{content.title}</Text>
        {content.description && <Text textStyle='body-sm' className='dataConsoleMuted'>{content.description}</Text>}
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

export function NoticeRegion({ queue, container }: { queue: Notices, container: HTMLElement | null }) {
  return (
    <ToastRegion queue={queue} container={container} aria-label='Notifications'>
      <NoticeToast />
    </ToastRegion>
  );
}
