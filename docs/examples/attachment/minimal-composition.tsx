import { Attachment, AttachmentThumbnail, Icon, Text } from '@vega-ui/react';
import { FileTextIcon } from '@vega-ui/icons';

export default function MinimalComposition() {
  return (
    <Attachment style={{ width: '100%', maxWidth: 320 }}>
      <AttachmentThumbnail><Icon><FileTextIcon /></Icon></AttachmentThumbnail>
      <div style={{ display: 'grid', minWidth: 0 }}>
        <Text size={2}>contract.pdf</Text>
        <Text size={1} style={{ color: 'var(--label-secondary)' }}>184 kB</Text>
      </div>
    </Attachment>
  );
}
