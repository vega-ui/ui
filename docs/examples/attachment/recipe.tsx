import {
  Attachment,
  AttachmentImage,
  AttachmentThumbnail,
  Button,
  Icon,
  Text,
  type AttachmentProps,
} from '@vega-ui/react';
import { FileTextIcon, XIcon } from '@vega-ui/icons';
import { formatFileSize } from '@vega-ui/i18n';
import { CSSProperties, ReactNode } from 'react';

const smallButton = { '--button-height': '24px', '--button-br-ratio': 0.5 } as CSSProperties;

interface MyAttachmentProps extends AttachmentProps {
  name: string
  size: number
  file?: Blob
  src?: string
  actions?: ReactNode
}

export function MyAttachment({ name, size, file, src, actions, ...props }: MyAttachmentProps) {
  return (
    <Attachment {...props}>
      <AttachmentThumbnail><AttachmentImage file={file} src={src} alt='' /><Icon><FileTextIcon /></Icon></AttachmentThumbnail>
      <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
        <Text textStyle='body-sm' title={name} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</Text>
        <Text textStyle='caption' style={{ color: 'var(--label-secondary)' }}>{formatFileSize(size, 'en-US')}</Text>
      </div>
      {actions}
    </Attachment>
  );
}

const cover = 'https://images.unsplash.com/photo-1635776062360-af423602aff3?w=88&h=88&fit=crop&auto=format';

export default function Recipe() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', width: '100%', maxWidth: 320 }}>
      <MyAttachment name='abstract-gradient.jpg' size={1_240_000} src={cover} />
      <MyAttachment
        name='quarterly-report-final-version.pdf'
        size={184_000}
        actions={(
          <Button square size='sm' variant='secondary' appearance='ghost' style={smallButton} aria-label='Remove quarterly-report-final-version.pdf'>
            <Icon size='sm' strokeWidth={2.5}><XIcon /></Icon>
          </Button>
        )}
      />
    </div>
  );
}
