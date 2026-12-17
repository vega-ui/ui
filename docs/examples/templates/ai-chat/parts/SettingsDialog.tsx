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
  VisuallyHidden,
} from '@vega-ui/react';
import { CircleAlertIcon } from '@vega-ui/icons';
import { formatCount, instructionsLimit, type Api, type Settings } from '../data';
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
  describedBy: string
  checked: boolean
  onChange: (checked: boolean) => void
}

function SwitchRow({ id, title, describedBy, checked, onChange }: SwitchRowProps) {
  return (
    <div className='aiChatGroupItem aiChatSettingRow'>
      <Label htmlFor={id}>{title}</Label>
      <Switch size='sm' className='aiChatSettingControl'>
        <SwitchInput id={id} checked={checked} aria-describedby={describedBy} onChange={(event) => onChange(event.currentTarget.checked)} />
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
  onNotify: (title: string, undo?: () => void) => void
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
      <div className='aiChatSettingsBar'>
        <ResponsiveDialogClose asChild>
          <Button type='button' size='sm' variant='secondary' appearance='transparent'>Cancel</Button>
        </ResponsiveDialogClose>
        <Heading id={titleId} as='h2' textStyle='label-lg'>Settings</Heading>
        <Button type='submit' size='sm' variant='primary' appearance='transparent' className='aiChatSettingsSave' disabled={saving || over} aria-busy={saving || undefined}>
          {saving && <Spinner size={1} variant='secondary' aria-hidden='true' />}
          {failed ? 'Retry' : 'Save'}
        </Button>
      </div>
      <div className='aiChatSettingsBody'>
        {failed && (
          <Alert variant='error' textStyle='label'>
            <AlertIcon><CircleAlertIcon /></AlertIcon>
            <AlertContent>
              <Text>Couldn’t save settings</Text>
              <Text textStyle='body-sm'>Nothing was changed. Save again to retry.</Text>
            </AlertContent>
          </Alert>
        )}
        <section className='aiChatGroup' aria-labelledby={`${id}-model`}>
          <Heading id={`${id}-model`} as='h3' textStyle='label' className='aiChatGroupTitle'>Model defaults</Heading>
          <div className='aiChatGroupBody'>
            <div className='aiChatGroupItem aiChatSettingField'>
              <div className='aiChatSettingRow'>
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
            </div>
            <div className='aiChatGroupItem aiChatSettingField'>
              <Label htmlFor={`${id}-instructions`}>Custom instructions</Label>
              <TextArea
                id={`${id}-instructions`}
                size='sm'
                rows={3}
                className='aiChatGroupInput aiChatSettingsInstructions'
                placeholder='How should Vega respond? Tone, format, things to avoid'
                aria-invalid={over || undefined}
                aria-describedby={`${id}-instructions-hint`}
                value={draft.instructions}
                onChange={(event) => setDraft({ ...draft, instructions: event.currentTarget.value })}
              />
            </div>
          </div>
          <div className='aiChatSettingLabelRow aiChatGroupNote'>
            <HelperText id={`${id}-instructions-hint`} invalid={over}>
              {over ? 'Shorten the instructions to save them.' : 'Lower creativity is more focused, higher is more varied. Instructions apply to every new chat.'}
            </HelperText>
            <HelperText invalid={over} className='aiChatNumber' aria-hidden='true'>
              {`${formatCount.format(draft.instructions.length)} / ${formatCount.format(instructionsLimit)}`}
            </HelperText>
          </div>
          <VisuallyHidden id={`${id}-temperature-hint`}>Lower is more focused and repeatable, higher is more varied.</VisuallyHidden>
        </section>
        <section className='aiChatGroup' aria-labelledby={`${id}-personal`}>
          <Heading id={`${id}-personal`} as='h3' textStyle='label' className='aiChatGroupTitle'>Personalization</Heading>
          <div className='aiChatGroupBody'>
            <SwitchRow id={`${id}-reasoning`} title='Show reasoning' describedBy={`${id}-reasoning-note`} checked={draft.showReasoning} onChange={(showReasoning) => setDraft({ ...draft, showReasoning })} />
            <div className='aiChatGroupItem aiChatSettingRow'>
              <Text id={`${id}-appearance`} textStyle='label-lg'>Appearance</Text>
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
          </div>
          <Text id={`${id}-reasoning-note`} textStyle='caption' className='aiChatGroupNote'>Reasoning shows how the model thought before it answered.</Text>
        </section>
        <section className='aiChatGroup' aria-labelledby={`${id}-memory-heading`}>
          <Heading id={`${id}-memory-heading`} as='h3' textStyle='label' className='aiChatGroupTitle'>Memory</Heading>
          <div className='aiChatGroupBody'>
            <SwitchRow id={`${id}-memory`} title='Remember details' describedBy={`${id}-memory-note`} checked={draft.memory} onChange={(memory) => setDraft({ ...draft, memory })} />
            <MemoryList api={api} container={container} compact={compact} enabled={draft.memory} onNotify={onNotify} />
          </div>
          <Text id={`${id}-memory-note`} textStyle='caption' className='aiChatGroupNote'>Vega uses what you share across chats. Temporary chats are never remembered.</Text>
        </section>
        <section className='aiChatGroup' aria-labelledby={`${id}-danger`}>
          <Heading id={`${id}-danger`} as='h3' textStyle='label' className='aiChatGroupTitle'>History</Heading>
          <div className='aiChatGroupBody'>
            <ResponsiveDialog compact={compact} open={confirming} onChangeOpen={setConfirming}>
              <ResponsiveDialogTrigger asChild>
                <button type='button' className='aiChatGroupItem aiChatGroupRow aiChatDanger'>Delete all chats…</button>
              </ResponsiveDialogTrigger>
              <ResponsiveDialogContent container={container} aria-labelledby={`${id}-confirm`} aria-describedby={`${id}-confirm-text`} className='aiChatDialog aiChatConfirm'>
                <Heading id={`${id}-confirm`} as='h2' textStyle='title'>Delete all chats?</Heading>
                <Text id={`${id}-confirm-text`} asChild textStyle='body-sm' className='aiChatMuted'>
                  <p>This removes every conversation in your history. Projects stay. You can’t undo this.</p>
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
  onNotify: (title: string, undo?: () => void) => void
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
