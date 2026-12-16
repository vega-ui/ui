import { useId, useState, type FormEvent } from 'react';
import { Alert, AlertContent, AlertIcon, Button, Heading, HelperText, Spinner, Text, TextArea } from '@vega-ui/react';
import { CircleAlertIcon } from '@vega-ui/icons';
import { formatCount, projectInstructionsLimit } from '../../data';

interface ProjectInstructionsProps {
  instructions: string
  saving: boolean
  failed: boolean
  onSave: (instructions: string) => void
}

export function ProjectInstructions({ instructions, saving, failed, onSave }: ProjectInstructionsProps) {
  const id = useId();
  const [draft, setDraft] = useState(instructions);
  const over = draft.length > projectInstructionsLimit;
  const dirty = draft !== instructions;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (over || !dirty) return;

    onSave(draft);
  };

  return (
    <form className='aiChatProjectCard' aria-labelledby={`${id}-title`} onSubmit={submit}>
      <div className='aiChatProjectCardHeader'>
        <Heading id={`${id}-title`} as='h2' textStyle='label'>Instructions</Heading>
        <Text textStyle='caption' className='aiChatMuted'>Every chat in this project follows them.</Text>
      </div>
      <TextArea
        size='sm'
        rows={4}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-hint`}
        aria-invalid={over || undefined}
        placeholder='For example: answer in British English, keep code under 40 lines, cite the files below.'
        className='aiChatProjectInstructions'
        value={draft}
        onChange={(event) => setDraft(event.currentTarget.value)}
      />
      <div className='aiChatSettingLabelRow'>
        <HelperText id={`${id}-hint`} invalid={over}>{over ? 'Shorten the instructions to save them.' : 'Only people in this project see them.'}</HelperText>
        <HelperText invalid={over} className='aiChatNumber' aria-hidden='true'>
          {`${formatCount.format(draft.length)} / ${formatCount.format(projectInstructionsLimit)}`}
        </HelperText>
      </div>
      {failed && (
        <Alert variant='error' appearance='surface' textStyle='label'>
          <AlertIcon><CircleAlertIcon /></AlertIcon>
          <AlertContent>
            <Text>Couldn’t save instructions</Text>
            <Text textStyle='body-sm'>Your text is still here. Save again to retry.</Text>
          </AlertContent>
        </Alert>
      )}
      <div className='aiChatDialogActions'>
        {dirty && <Button type='button' size='sm' variant='secondary' appearance='ghost' onClick={() => setDraft(instructions)}>Discard</Button>}
        <Button type='submit' size='sm' disabled={!dirty || over || saving} aria-busy={saving || undefined}>
          {saving && <Spinner size={1} variant='secondary' aria-hidden='true' />}
          {failed ? 'Retry' : 'Save'}
        </Button>
      </div>
    </form>
  );
}
