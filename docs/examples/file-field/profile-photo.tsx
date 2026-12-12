import { Avatar, AvatarFallback, AvatarImage, FileField, FileFieldInput, FileFieldTrigger, Text } from '@vega-ui/react';
import { useEffect, useState } from 'react';

export default function ProfilePhoto() {
  const [photo, setPhoto] = useState<File | undefined>();
  const [preview, setPreview] = useState('');

  useEffect(() => {
    if (!photo) {
      setPreview('');
      return;
    }

    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-8)', width: '100%', maxWidth: 360 }}>
      <Avatar size='xl' aria-hidden='true'>
        {preview && <AvatarImage src={preview} alt='' />}
        <AvatarFallback>JL</AvatarFallback>
      </Avatar>
      <div style={{ display: 'grid', justifyItems: 'start', gap: 'var(--spacing-3)', minWidth: 0, flex: 1 }}>
        <Text textStyle='label'>Profile photo</Text>
        <FileField accept='image/*' onChangeFiles={(files) => setPhoto(files[0])}>
          <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
            <FileFieldInput name='photo' />
            {photo ? 'Change photo' : 'Upload photo'}
          </FileFieldTrigger>
        </FileField>
        <Text textStyle='caption' style={{ color: 'var(--label-secondary)', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {photo ? photo.name : 'JPG, PNG or GIF'}
        </Text>
      </div>
    </div>
  );
}
