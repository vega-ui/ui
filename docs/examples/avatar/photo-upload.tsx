import { FormEvent, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage, Button, FileField, FileFieldClear, FileFieldInput, FileFieldTrigger, Text } from '@vega-ui/react';
import { useObjectUrl } from '@vega-ui/hooks';
import { formatFileSize } from '@vega-ui/i18n';

export default function PhotoUpload() {
  const [photo, setPhoto] = useState<File>();
  const [result, setResult] = useState('');
  const preview = useObjectUrl(photo);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const file = new FormData(event.currentTarget).get('avatar');
    if (!(file instanceof File) || file.size === 0) {
      setResult('No photo selected: initials will be used.');
      return;
    }
    setResult(`Uploading ${file.name} (${formatFileSize(file.size, 'en-US')})`);
  };

  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 'var(--spacing-12)', justifyItems: 'start', width: '100%' }}>
      <FileField accept='image/png, image/jpeg, image/webp' onChangeFiles={(files) => setPhoto(files[0])} style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-8)', minWidth: 0, maxWidth: '100%' }}>
        <Avatar size='xl' role='img' aria-label='Profile photo preview'>
          {preview && <AvatarImage key={preview} src={preview} alt='' />}
          <AvatarFallback>MC</AvatarFallback>
        </Avatar>
        <div style={{ display: 'grid', justifyItems: 'start', gap: 'var(--spacing-3)', minWidth: 0 }}>
          <Text textStyle='label'>Profile photo</Text>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)' }}>
            <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
              <FileFieldInput name='avatar' />
              {photo ? 'Change photo' : 'Choose photo'}
            </FileFieldTrigger>
            <FileFieldClear size='sm'>Remove</FileFieldClear>
          </div>
        </div>
      </FileField>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--spacing-4)' }}>
        <Button type='submit' size='sm'>Save photo</Button>
        <Text textStyle='body-sm' role='status' style={{ color: 'var(--label-secondary)', overflowWrap: 'anywhere' }}>{result}</Text>
      </div>
    </form>
  );
}
