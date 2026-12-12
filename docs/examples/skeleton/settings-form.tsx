import { Button, Label, Skeleton, Text, TextField, TextFieldInput } from '@vega-ui/react';
import { useEffect, useState, type FormEvent } from 'react';

export default function SettingsForm() {
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [saved, setSaved] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setName('Acme Studio');
      setEmail('team@acme.studio');
      setLoading(false);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, []);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSaved(`Saved ${data.get('workspace')}`);
  };

  return (
    <form aria-busy={loading} onSubmit={onSubmit} style={{ display: 'grid', gap: 'var(--spacing-12)', width: '100%', maxWidth: 400 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor='workspace-name'>Workspace name</Label>
        <Skeleton asChild loading={loading}>
          <TextField>
            <TextFieldInput id='workspace-name' name='workspace' value={name} onChange={(event) => setName(event.target.value)} required />
          </TextField>
        </Skeleton>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor='workspace-email'>Contact email</Label>
        <Skeleton asChild loading={loading}>
          <TextField>
            <TextFieldInput id='workspace-email' name='email' type='email' value={email} onChange={(event) => setEmail(event.target.value)} required />
          </TextField>
        </Skeleton>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-8)' }}>
        <Text textStyle='body-sm' role='status' style={{ color: 'var(--label-secondary)' }}>{saved}</Text>
        <Skeleton asChild loading={loading}>
          <Button type='submit'>Save changes</Button>
        </Skeleton>
      </div>
    </form>
  );
}
