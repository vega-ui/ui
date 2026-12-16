import { useId } from 'react';
import { Button, Icon, Text, Toast, ToastClose, ToastRegion, useToastContext, type ToastQueue } from '@vega-ui/react';
import { CircleAlertIcon, CircleCheckIcon, XIcon } from '@vega-ui/icons';
import { closeButtonStyle } from './CloseButton';

export interface Notice {
  title: string
  description?: string
  tone: 'success' | 'error'
  action?: { label: string, onAction: () => void }
}

function NoticeToast() {
  const { content } = useToastContext<Notice>();
  const titleId = useId();

  return (
    <Toast aria-labelledby={titleId} className='appointmentsToast'>
      <span aria-hidden='true' className='appointmentsToastIcon' data-tone={content.tone}>
        <Icon size='sm'>{content.tone === 'success' ? <CircleCheckIcon /> : <CircleAlertIcon />}</Icon>
      </span>
      <div className='appointmentsToastText'>
        <Text id={titleId} textStyle='label'>{content.title}</Text>
        {content.description && <Text textStyle='body-sm' className='appointmentsMuted'>{content.description}</Text>}
      </div>
      {content.action && (
        <ToastClose asChild onClick={content.action.onAction}>
          <Button size='sm' variant='primary' appearance='ghost'>{content.action.label}</Button>
        </ToastClose>
      )}
      <ToastClose asChild>
        <Button square size='sm' aria-label='Dismiss' variant='secondary' appearance='ghost' style={closeButtonStyle}>
          <Icon size='xs'><XIcon strokeWidth={2.5} /></Icon>
        </Button>
      </ToastClose>
    </Toast>
  );
}

export function Notices({ queue, container }: { queue: ToastQueue<Notice>, container: HTMLElement | null }) {
  return (
    <ToastRegion queue={queue} container={container} aria-label='Notifications'>
      <NoticeToast />
    </ToastRegion>
  );
}
