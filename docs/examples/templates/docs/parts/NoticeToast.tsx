import { useId } from 'react';
import { Button, Text, Toast, ToastClose, useToastContext } from '@vega-ui/react';
import { CloseButton } from './common';
import type { Notice } from './types';

export function NoticeToast() {
  const { content } = useToastContext<Notice>();
  const textId = useId();

  return (
    <Toast aria-labelledby={textId} className='docsToast'>
      <Text id={textId} textStyle='label' className='docsToastText'>{content.text}</Text>
      {content.action && (
        <ToastClose asChild onClick={content.action}>
          <Button size='sm' variant='primary' appearance='ghost'>{content.actionLabel}</Button>
        </ToastClose>
      )}
      <ToastClose asChild>
        <CloseButton aria-label='Dismiss' />
      </ToastClose>
    </Toast>
  );
}
