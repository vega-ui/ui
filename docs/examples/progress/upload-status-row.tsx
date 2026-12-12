import { Attachment, AttachmentThumbnail, Icon, Progress, ProgressTrack, Text } from '@vega-ui/react';
import { FileTextIcon } from '@vega-ui/icons';
import { useId } from 'react';

export default function UploadStatusRow() {
  const nameId = useId();
  const uploadedMb = 4.2;
  const totalMb = 12;
  const percent = Math.round((uploadedMb / totalMb) * 100);

  return (
    <Attachment aria-busy='true' style={{ width: '100%', maxWidth: 360 }}>
      <AttachmentThumbnail><Icon><FileTextIcon /></Icon></AttachmentThumbnail>
      <div style={{ display: 'grid', gap: 'var(--spacing-2)', flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 'var(--spacing-8)' }}>
          <Text id={nameId} textStyle='body-sm' style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>quarterly-report.pdf</Text>
          <Text textStyle='caption' style={{ flexShrink: 0, color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>{uploadedMb} of {totalMb} MB</Text>
        </div>
        <Progress
          value={percent}
          aria-valuetext={`${percent}%, ${uploadedMb} of ${totalMb} MB`}
          aria-labelledby={nameId}
          size='sm'
        >
          <ProgressTrack />
        </Progress>
      </div>
    </Attachment>
  );
}
