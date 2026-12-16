import { useId, useState, type FormEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Button,
  Heading,
  HelperText,
  Label,
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { CircleAlertIcon } from '@vega-ui/icons';
import type { Cluster } from '../../data';
import { plural } from '../../format';

import { CloseButton } from '../../parts/common';
import { ResponsiveDialog } from '../../parts/ResponsiveDialog';

interface DeleteDialogProps {
  clusters: Cluster[]
  open: boolean
  confirmName?: boolean
  onChangeOpen(open: boolean): void
  onDelete(clusters: Cluster[]): Promise<void>
}

export function DeleteDialog({ clusters, open, confirmName, onChangeOpen, onDelete }: DeleteDialogProps) {
  const titleId = useId();
  const fieldId = useId();
  const [typed, setTyped] = useState('');
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');
  const single = clusters.length === 1 ? clusters[0] : null;
  const nodes = clusters.reduce((sum, cluster) => sum + cluster.nodeCount, 0);
  const expected = single?.name ?? '';
  const mismatch = confirmName === true && typed !== expected;

  const changeOpen = (next: boolean) => {
    onChangeOpen(next);
    setTyped('');
    setFailure('');
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mismatch) return;

    setPending(true);
    setFailure('');
    try {
      await onDelete(clusters);
      setPending(false);
      changeOpen(false);
    } catch (error) {
      setPending(false);
      setFailure(error instanceof Error ? error.message : 'The clusters were not deleted.');
    }
  };

  return (
    <ResponsiveDialog open={open} onChangeOpen={changeOpen} aria-labelledby={titleId}>
        <div className='cloudConsoleDialogHeader'>
          <Heading id={titleId} as='h2' textStyle='title' className='cloudConsoleBreak'>
            {single ? `Delete ${single.name}?` : `Delete ${plural(clusters.length, 'cluster')}?`}
          </Heading>
          <CloseButton onClick={() => changeOpen(false)} />
        </div>
        <form noValidate onSubmit={submit} className='cloudConsoleDialogBody'>
          <Text textStyle='body-sm' className='cloudConsoleMuted'>
            {plural(nodes, 'node')} and their volumes are destroyed. Workloads stop immediately and this cannot be undone.
          </Text>
          {!single && (
            <ul className='cloudConsoleDeleteList'>
              {clusters.slice(0, 6).map((cluster) => <li key={cluster.id}><Text textStyle='body-sm' className='cloudConsoleTruncate'>{cluster.name}</Text></li>)}
              {clusters.length > 6 && <li><Text textStyle='body-sm' className='cloudConsoleMuted'>and {clusters.length - 6} more</Text></li>}
            </ul>
          )}
          {confirmName && single && (
            <div className='cloudConsoleField'>
              <Label size='sm' htmlFor={fieldId}>Type <strong className='cloudConsoleBreak'>{single.name}</strong> to confirm</Label>
              <TextField size='sm'>
                <TextFieldInput id={fieldId} value={typed} autoComplete='off' spellCheck={false} aria-describedby={`${fieldId}-hint`} onChange={(event) => setTyped(event.target.value)} />
              </TextField>
              <HelperText id={`${fieldId}-hint`} size='sm'>The delete button unlocks when the name matches.</HelperText>
            </div>
          )}
          {failure && (
            <Alert variant='error' role='alert'>
              <AlertIcon><CircleAlertIcon /></AlertIcon>
              <AlertContent>
                <Text>Nothing was deleted</Text>
                <Text textStyle='body-sm'>{failure}</Text>
              </AlertContent>
            </Alert>
          )}
          <div className='cloudConsoleDialogFooter'>
            <Button type='button' size='sm' variant='secondary' appearance='ghost' onClick={() => changeOpen(false)}>Cancel</Button>
            <Button type='submit' size='sm' className='cloudConsoleDanger' disabled={pending || mismatch}>
              {pending ? 'Deleting…' : 'Delete'}
            </Button>
          </div>
        </form>
    </ResponsiveDialog>
  );
}
