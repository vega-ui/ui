import type { ReactNode } from 'react';
import { Attachment, AttachmentImage, AttachmentThumbnail, Icon, Text } from '@vega-ui/react';
import { FileIcon, FileTextIcon, ImageIcon } from '@vega-ui/icons';
import { formatFileSize } from '@vega-ui/i18n';
import type { FileInfo } from '../data';
import { fileHue } from '../hues';

const fileIcon = (type: string) => {
  if (type.startsWith('image/')) return <ImageIcon />;
  if (type === 'application/pdf' || type.startsWith('text/')) return <FileTextIcon />;

  return <FileIcon />;
};

interface FileChipProps {
  file: FileInfo
  action?: ReactNode
}

export function FileChip({ file, action }: FileChipProps) {
  return (
    <Attachment asChild className='aiChatFile'>
      <li>
        <AttachmentThumbnail className='aiChatFileThumb' data-hue={fileHue(file.name, file.type)}>
          {file.file && file.type.startsWith('image/') && <AttachmentImage file={file.file} alt='' />}
          <Icon size='sm'>{fileIcon(file.type)}</Icon>
        </AttachmentThumbnail>
        <span className='aiChatFileText'>
          <Text textStyle='label-sm' className='aiChatTruncate'>{file.name}</Text>
          <Text textStyle='caption' className='aiChatMuted aiChatNumber'>{formatFileSize(file.size, 'en-US')}</Text>
        </span>
        {action}
      </li>
    </Attachment>
  );
}
