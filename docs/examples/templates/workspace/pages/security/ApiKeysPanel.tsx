import { useId, useState, type FormEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Button,
  Code,
  Heading,
  HelperText,
  Icon,
  Label,
  Table,
  TableBody,
  TableData,
  TableHead,
  TableHeading,
  TableRow,
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { CircleAlertIcon, KeyRoundIcon, PlusIcon, TriangleAlertIcon } from '@vega-ui/icons';
import type { ApiKey, Security } from '../../data';
import { useWorkspace } from '../../lib/context';
import { formatDate, formatRelative } from '../../lib/format';
import { CloseButton, EmptyState, Panel } from '../../parts/common';
import { ResponsiveDialog, ResponsiveDialogClose, ResponsiveDialogContent } from '../../parts/ResponsiveDialog';
import { CopyButton } from '../../parts/CopyButton';
import { PagedFooter, usePaged } from '../../parts/PagedFooter';

const PAGE_SIZE = 5;

interface CreateKeyFormProps {
  onCreated(security: Security, secret: string): void
}

function CreateKeyForm({ onCreated }: CreateKeyFormProps) {
  const { api } = useWorkspace();
  const id = useId();
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [failure, setFailure] = useState('');
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (name.trim() === '') {
      setError('Name the key after what uses it, like “Data export”.');
      return;
    }

    setPending(true);
    setFailure('');
    try {
      const result = await api.createApiKey(name.trim());
      onCreated(result.security, result.secret);
    } catch (problem) {
      setPending(false);
      setFailure(problem instanceof Error ? problem.message : 'The key was not created.');
    }
  };

  return (
    <form noValidate onSubmit={submit} className='workspaceForm'>
      {failure && (
        <Alert variant='error' role='alert'>
          <AlertIcon><CircleAlertIcon /></AlertIcon>
          <AlertContent>
            <Text>Key not created</Text>
            <Text textStyle='body-sm'>{failure}</Text>
          </AlertContent>
        </Alert>
      )}
      <div className='workspaceField'>
        <Label size='sm' htmlFor={`${id}-name`}>Key name</Label>
        <TextField size='sm'>
          <TextFieldInput
            id={`${id}-name`}
            placeholder='Data export'
            value={name}
            aria-invalid={error !== '' || undefined}
            aria-describedby={`${id}-hint`}
            onChange={(event) => {
              setName(event.target.value);
              setError('');
            }}
          />
        </TextField>
        <HelperText id={`${id}-hint`} invalid={error !== ''}>{error === '' ? 'Only you and admins can see key names.' : error}</HelperText>
      </div>
      <div className='workspaceDialogFooter'>
        <ResponsiveDialogClose asChild>
          <Button type='button' size='sm' variant='secondary' appearance='ghost'>Cancel</Button>
        </ResponsiveDialogClose>
        <Button type='submit' size='sm' disabled={pending}>{pending ? 'Creating…' : 'Create key'}</Button>
      </div>
    </form>
  );
}

function SecretView({ secret }: { secret: string }) {
  return (
    <div className='workspaceForm'>
      <Alert variant='warning'>
        <AlertIcon><TriangleAlertIcon /></AlertIcon>
        <AlertContent>
          <Text>Copy the key now</Text>
          <Text textStyle='body-sm'>For your security it is shown only once. If you lose it, create a new one.</Text>
        </AlertContent>
      </Alert>
      <div className='workspaceCodeRow'>
        <Code textStyle='body-sm' className='workspaceCode workspaceCodeWide'>{secret}</Code>
        <CopyButton value={secret} label='Copy API key' />
      </div>
      <div className='workspaceDialogFooter'>
        <ResponsiveDialogClose asChild>
          <Button size='sm'>Done</Button>
        </ResponsiveDialogClose>
      </div>
    </div>
  );
}

interface ApiKeysPanelProps {
  security: Security
  onSaved(security: Security): void
}

export function ApiKeysPanel({ security, onSaved }: ApiKeysPanelProps) {
  const { api, notify } = useWorkspace();
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [secret, setSecret] = useState('');
  const paged = usePaged(security.apiKeys, PAGE_SIZE);

  const changeOpen = (next: boolean) => {
    setOpen(next);
    if (!next) setSecret('');
  };

  const created = (next: Security, value: string) => {
    onSaved(next);
    setSecret(value);
  };

  const revoke = async (key: ApiKey) => {
    onSaved(await api.revokeApiKey(key.id));
    notify({ tone: 'info', title: 'Key revoked', description: `Requests signed with “${key.name}” now fail.`, action: { label: 'Undo', onAction: async () => onSaved(await api.restoreApiKey(key)) } });
  };

  const createButton = (
    <Button size='sm' variant='secondary' appearance='ghost' onClick={() => setOpen(true)}>
      <Icon size='sm'><PlusIcon /></Icon>
      Create key
    </Button>
  );

  return (
    <Panel title='API keys' description='Keys act as you. Keep them out of code you share.' actions={security.apiKeys.length > 0 && createButton}>
      {security.apiKeys.length === 0 ? (
        <EmptyState icon={<KeyRoundIcon />} title='No API keys' description='Create a key to connect scripts and other tools to your workspace.' action={createButton} />
      ) : (
        <div className='workspaceTabBody'>
          <div className='workspaceTableFrame'>
            <Table className='workspaceTable' aria-label='API keys'>
              <TableHead>
                <TableRow>
                  <TableHeading scope='col'>Name</TableHeading>
                  <TableHeading scope='col' className='workspaceHideNarrow workspaceDateColumn'>Created</TableHeading>
                  <TableHeading scope='col' className='workspaceDateColumn'>Last used</TableHeading>
                  <TableHeading scope='col' className='workspaceRevokeColumn'><span className='workspaceVisuallyHidden'>Actions</span></TableHeading>
                </TableRow>
              </TableHead>
              <TableBody>
                {paged.visible.map((key) => (
                  <TableRow key={key.id}>
                    <TableData>
                      <div className='workspaceStack'>
                        <Text textStyle='label' className='workspaceClamp'>{key.name}</Text>
                        <Code className='workspaceKeyPrefix'>{key.prefix}…</Code>
                      </div>
                    </TableData>
                    <TableData className='workspaceHideNarrow'><Text textStyle='body-sm' className='workspaceMuted workspaceNoWrap'>{formatDate(key.createdAt)}</Text></TableData>
                    <TableData><Text textStyle='body-sm' className='workspaceMuted workspaceNoWrap'>{formatRelative(key.lastUsed)}</Text></TableData>
                    <TableData className='workspaceEnd'>
                      <Button size='sm' variant='secondary' appearance='transparent' className='workspaceDangerText' aria-label={`Revoke ${key.name}`} onClick={() => revoke(key)}>Revoke</Button>
                    </TableData>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <PagedFooter label='API key pages' page={paged.page} pageCount={paged.pageCount} start={paged.start} shown={paged.visible.length} total={paged.total} onChangePage={paged.setPage} />
        </div>
      )}
      <ResponsiveDialog open={open} onChangeOpen={changeOpen}>
        <ResponsiveDialogContent aria-labelledby={titleId} className='workspaceDialog'>
          <div className='workspaceDialogHeader'>
            <Heading id={titleId} as='h2' textStyle='title'>{secret === '' ? 'Create API key' : 'Your new API key'}</Heading>
            <ResponsiveDialogClose asChild>
              <CloseButton />
            </ResponsiveDialogClose>
          </div>
          {open && secret === '' && <CreateKeyForm onCreated={created} />}
          {secret !== '' && <SecretView secret={secret} />}
        </ResponsiveDialogContent>
      </ResponsiveDialog>
    </Panel>
  );
}
