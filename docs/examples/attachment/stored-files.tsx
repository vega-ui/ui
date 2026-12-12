import { Attachment, AttachmentImage, AttachmentThumbnail, Icon, Text } from '@vega-ui/react';
import { DownloadIcon, FileSpreadsheetIcon, FileTextIcon, ImageIcon } from '@vega-ui/icons';
import { formatFileSize } from '@vega-ui/i18n';

const thumbnail = (photo: string) => `https://images.unsplash.com/${photo}?w=88&h=88&fit=crop&auto=format`;

const files = [
  { name: 'cover-lavender.jpg', size: 2_380_000, uploaded: 'Dec 2', icon: <ImageIcon />, thumbnail: thumbnail('photo-1635776063328-153b13e3c245') },
  { name: 'cover-sage.jpg', size: 2_105_000, uploaded: 'Dec 2', icon: <ImageIcon />, thumbnail: thumbnail('photo-1649861742672-20152f77c1f5') },
  { name: 'budget-2027.xlsx', size: 48_200, uploaded: 'Nov 28', icon: <FileSpreadsheetIcon />, thumbnail: undefined },
  { name: 'inspection-report.pdf', size: 912_000, uploaded: 'Nov 21', icon: <FileTextIcon />, thumbnail: undefined },
];

export default function StoredFiles() {
  return (
    <ul aria-label='Project files' style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 360, margin: 0, padding: 0, listStyle: 'none' }}>
      {files.map((file) => (
        <li key={file.name}>
          <Attachment asChild>
            <a href={file.thumbnail ?? `data:text/plain,${encodeURIComponent(file.name)}`} download={file.name}>
              <AttachmentThumbnail><AttachmentImage src={file.thumbnail} alt='' /><Icon>{file.icon}</Icon></AttachmentThumbnail>
              <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
                <Text textStyle='body-sm' style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</Text>
                <Text textStyle='caption' style={{ color: 'var(--label-secondary)' }}>{formatFileSize(file.size, 'en-US')} · {file.uploaded}</Text>
              </div>
              <Icon size='xs' style={{ color: 'var(--label-secondary)', marginInlineEnd: 'var(--spacing-4)' }}><DownloadIcon /></Icon>
            </a>
          </Attachment>
        </li>
      ))}
    </ul>
  );
}
