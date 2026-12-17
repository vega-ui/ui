import { useId } from 'react';
import {
  Button,
  Icon,
  Text,
  Toast,
  ToastClose,
  ToastRegion,
  useToastContext,
  type ToastQueue,
} from '@vega-ui/react';
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, XIcon } from '@vega-ui/icons';
import type { Notice } from '../lib/context';

const toneIcons = {
  success: <CircleCheckIcon />,
  error: <CircleAlertIcon />,
  info: <InfoIcon />,
};

function NoticeToast() {
  const { content } = useToastContext<Notice>();
  const titleId = useId();

  return (
    <Toast aria-labelledby={titleId} className='workspaceToast' data-tone={content.tone}>
      <span className='workspaceToastIcon' aria-hidden='true'>
        <Icon size='sm'>{toneIcons[content.tone]}</Icon>
      </span>
      <div className='workspaceToastText'>
        <Text id={titleId} textStyle='label'>{content.title}</Text>
        {content.description && <Text textStyle='body-sm' className='workspaceMuted'>{content.description}</Text>}
      </div>
      {content.action && (
        <ToastClose asChild onClick={content.action.onAction}>
          <Button size='sm' variant='primary' appearance='ghost' className='workspaceToastAction'>{content.action.label}</Button>
        </ToastClose>
      )}
      <ToastClose asChild>
        <Button square size='sm' aria-label='Dismiss' variant='secondary' appearance='ghost' className='workspaceClose'>
          <Icon size='xs'><XIcon strokeWidth={2.5} /></Icon>
        </Button>
      </ToastClose>
    </Toast>
  );
}

export function NoticeRegion({ queue, container }: { queue: ToastQueue<Notice>, container: HTMLElement | null }) {
  return (
    <ToastRegion queue={queue} container={container} aria-label='Notifications' placement='bottom-end'>
      <NoticeToast />
    </ToastRegion>
  );
}
