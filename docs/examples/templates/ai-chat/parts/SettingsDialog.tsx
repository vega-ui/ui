import { useId, useState, type FormEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Button,
  Heading,
  HelperText,
  Label,
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  SegmentedControlItemInput,
  Separator,
  Slider,
  SliderRange,
  SliderThumb,
  SliderThumbIndicator,
  SliderThumbInput,
  SliderTrack,
  Spinner,
  Switch,
  SwitchIndicator,
  SwitchInput,
  Text,
  TextArea,
} from '@vega-ui/react';
import { CircleAlertIcon } from '@vega-ui/icons';
import { formatCount, instructionsLimit, type Api, type Settings } from '../data';
import { CloseButton } from './Controls';
import { ResponsiveDialog, ResponsiveDialogClose, ResponsiveDialogContent, ResponsiveDialogTrigger } from './ResponsiveDialog';
import { MemoryList } from './MemorySection';

const creativity = (value: number) => {
  if (value < 0.35) return 'Precise';
  if (value > 0.75) return 'Creative';

  return 'Balanced';
};

interface SwitchRowProps {
  id: string
  title: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}

function SwitchRow({ id, title, description, checked, onChange }: SwitchRowProps) {
  return (
    <div className='aiChatSettingRow'>
      <div className='aiChatSettingText'>
        <Label htmlFor={id}>{title}</Label>
        <Text id={`${id}-description`} textStyle='body-sm' className='aiChatMuted'>{description}</Text>
      </div>
      <Switch size='sm' className='aiChatSettingControl'>
        <SwitchInput id={id} checked={checked} aria-describedby={`${id}-description`} onChange={(event) => onChange(event.currentTarget.checked)} />
        <SwitchIndicator />
      </Switch>
    </div>
  );
}

interface SettingsFormProps {
  settings: Settings
  saving: boolean
  failed: boolean
  onSave: (settings: Settings) => void
  onDeleteAll: () => void
  onNotify: (message: string) => void
  titleId: string
  container: HTMLElement | null
  compact: boolean
  api: Api
}

function SettingsForm({ settings, saving, failed, onSave, onDeleteAll, onNotify, titleId, container, compact, api }: SettingsFormProps) {
  const id = useId();
  const [draft, setDraft] = useState(settings);
  const [confirming, setConfirming] = useState(false);
  const over = draft.instructions.length > instructionsLimit;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!over) onSave(draft);
  };

  const confirmDelete = () => {
    setConfirming(false);
    onDeleteAll();
  };

  return (
    <form className='aiChatSettings' onSubmit={submit}>
      <div className='aiChatDialogHeader'>
        <Heading id={titleId} as='h2' textStyle='title'>Settings</Heading>
        <ResponsiveDialogClose asChild>
          <CloseButton label='Close settings' />
        </ResponsiveDialogClose>
      </div>
      <div className='aiChatSettingsBody'>
        <section className='aiChatSettingsSection' aria-labelledby={`${id}-model`}>
          <Heading id={`${id}-model`} as='h3' textStyle='label' className='aiChatSettingsHeading'>Model defaults</Heading>
          <div className='aiChatSettingField'>
            <div className='aiChatSettingLabelRow'>
              <Label htmlFor={`${id}-temperature`}>Creativity</Label>
              <Text textStyle='body-sm' className='aiChatMuted aiChatNumber'>{`${creativity(draft.temperature)} · ${draft.temperature.toFixed(1)}`}</Text>
            </div>
            <Slider size='sm' min={0} max={1} step={0.1} value={draft.temperature} onChangeValue={(temperature) => setDraft({ ...draft, temperature })}>
              <SliderTrack>
                <SliderRange />
              </SliderTrack>
              <SliderThumb>
                <SliderThumbInput id={`${id}-temperature`} aria-valuetext={`${creativity(draft.temperature)}, ${draft.temperature.toFixed(1)}`} aria-describedby={`${id}-temperature-hint`} />
                <SliderThumbIndicator />
              </SliderThumb>
            </Slider>
            <HelperText id={`${id}-temperature-hint`}>Lower is more focused and repeatable, higher is more varied.</HelperText>
          </div>
          <div className='aiChatSettingField'>
            <Label htmlFor={`${id}-instructions`}>Custom instructions</Label>
            <TextArea
              id={`${id}-instructions`}
              size='sm'
              rows={3}
              className='aiChatSettingsInstructions'
              placeholder='How should Vega respond? Tone, format, things to avoid'
              aria-invalid={over || undefined}
              aria-describedby={`${id}-instructions-hint`}
              value={draft.instructions}
              onChange={(event) => setDraft({ ...draft, instructions: event.currentTarget.value })}
            />
            <div className='aiChatSettingLabelRow'>
              <HelperText id={`${id}-instructions-hint`} invalid={over}>
                {over ? 'Shorten the instructions to save them.' : 'Applies to every new chat.'}
              </HelperText>
              <HelperText invalid={over} className='aiChatNumber' aria-hidden='true'>
                {`${formatCount.format(draft.instructions.length)} / ${formatCount.format(instructionsLimit)}`}
              </HelperText>
            </div>
          </div>
        </section>
        <Separator />
        <section className='aiChatSettingsSection' aria-labelledby={`${id}-personal`}>
          <Heading id={`${id}-personal`} as='h3' textStyle='label' className='aiChatSettingsHeading'>Personalization</Heading>
          <SwitchRow id={`${id}-reasoning`} title='Show reasoning' description='Show how the model thought before it answered.' checked={draft.showReasoning} onChange={(showReasoning) => setDraft({ ...draft, showReasoning })} />
        </section>
        <Separator />
        <section className='aiChatSettingsSection' aria-labelledby={`${id}-memory-heading`}>
          <Heading id={`${id}-memory-heading`} as='h3' textStyle='label' className='aiChatSettingsHeading'>Memory</Heading>
          <SwitchRow id={`${id}-memory`} title='Remember details' description='Let Vega remember what you share and use it across chats. Temporary chats are never remembered.' checked={draft.memory} onChange={(memory) => setDraft({ ...draft, memory })} />
          <MemoryList api={api} container={container} compact={compact} enabled={draft.memory} onNotify={onNotify} />
        </section>
        <Separator />
        <section className='aiChatSettingsSection' aria-labelledby={`${id}-appearance`}>
          <div className='aiChatSettingRow'>
            <Heading id={`${id}-appearance`} as='h3' textStyle='label'>Appearance</Heading>
            <SegmentedControl
              size='sm'
              name={`${id}-theme`}
              aria-labelledby={`${id}-appearance`}
              value={draft.appearance}
              onChangeValue={(appearance) => setDraft({ ...draft, appearance })}
            >
              <SegmentedControlItem value='light'><SegmentedControlItemInput />Light</SegmentedControlItem>
              <SegmentedControlItem value='dark'><SegmentedControlItemInput />Dark</SegmentedControlItem>
              <SegmentedControlItem value='system'><SegmentedControlItemInput />System</SegmentedControlItem>
              <SegmentedControlIndicator />
            </SegmentedControl>
          </div>
        </section>
        <Separator />
        <section className='aiChatSettingsSection' aria-labelledby={`${id}-danger`}>
          <div className='aiChatSettingRow'>
            <div className='aiChatSettingText'>
              <Heading id={`${id}-danger`} as='h3' textStyle='label'>Delete all chats</Heading>
              <Text textStyle='body-sm' className='aiChatMuted'>Removes every conversation. Projects stay.</Text>
            </div>
            <ResponsiveDialog compact={compact} open={confirming} onChangeOpen={setConfirming}>
              <ResponsiveDialogTrigger asChild>
                <Button type='button' size='sm' variant='secondary' appearance='ghost' className='aiChatDanger aiChatSettingControl'>Delete all</Button>
              </ResponsiveDialogTrigger>
              <ResponsiveDialogContent container={container} aria-labelledby={`${id}-confirm`} aria-describedby={`${id}-confirm-text`} className='aiChatDialog aiChatConfirm'>
                <Heading id={`${id}-confirm`} as='h2' textStyle='title'>Delete all chats?</Heading>
                <Text id={`${id}-confirm-text`} asChild textStyle='body-sm' className='aiChatMuted'>
                  <p>This removes every conversation in your history. You can’t undo this.</p>
                </Text>
                <div className='aiChatDialogActions'>
                  <ResponsiveDialogClose asChild>
                    <Button type='button' size='sm' variant='secondary' appearance='ghost'>Cancel</Button>
                  </ResponsiveDialogClose>
                  <Button type='button' size='sm' className='aiChatDangerFill' onClick={confirmDelete}>Delete all chats</Button>
                </div>
              </ResponsiveDialogContent>
            </ResponsiveDialog>
          </div>
        </section>
        {failed && (
          <Alert variant='error' appearance='surface' textStyle='label'>
            <AlertIcon><CircleAlertIcon /></AlertIcon>
            <AlertContent>
              <Text>Couldn’t save settings</Text>
              <Text textStyle='body-sm'>Nothing was changed. Save again to retry.</Text>
            </AlertContent>
          </Alert>
        )}
      </div>
      <div className='aiChatDialogActions aiChatSettingsFooter'>
        <ResponsiveDialogClose asChild>
          <Button type='button' size='sm' variant='secondary' appearance='ghost'>Cancel</Button>
        </ResponsiveDialogClose>
        <Button type='submit' size='sm' disabled={saving || over} aria-busy={saving || undefined}>
          {saving && <Spinner size={1} variant='secondary' aria-hidden='true' />}
          {failed ? 'Retry' : 'Save'}
        </Button>
      </div>
    </form>
  );
}

interface SettingsDialogProps {
  open: boolean
  container: HTMLElement | null
  compact: boolean
  settings: Settings
  saving: boolean
  failed: boolean
  onChangeOpen: (open: boolean) => void
  onSave: (settings: Settings) => void
  onDeleteAll: () => void
  onNotify: (message: string) => void
  api: Api
}

export function SettingsDialog({ open, container, compact, settings, saving, failed, onChangeOpen, onSave, onDeleteAll, onNotify, api }: SettingsDialogProps) {
  const titleId = useId();

  return (
    <ResponsiveDialog compact={compact} open={open} onChangeOpen={onChangeOpen}>
      <ResponsiveDialogContent container={container} aria-labelledby={titleId} className='aiChatDialog aiChatSettingsDialog'>
        <SettingsForm settings={settings} saving={saving} failed={failed} onSave={onSave} onDeleteAll={onDeleteAll} onNotify={onNotify} titleId={titleId} container={container} compact={compact} api={api} />
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
