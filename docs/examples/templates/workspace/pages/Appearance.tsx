import { useId, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorField,
  ColorFieldInput,
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  Fieldset,
  FieldsetLegend,
  Icon,
  Label,
  Link,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Progress,
  ProgressTrack,
  Radio,
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  SegmentedControlItemInput,
  Skeleton,
  SliderThumb,
  SliderThumbInput,
  Switch,
  SwitchIndicator,
  SwitchInput,
  Text,
} from '@vega-ui/react';
import { MonitorIcon, MoonIcon, SunIcon } from '@vega-ui/icons';
import { accentPresets, type AppearanceSettings, type Density, type ThemeChoice } from '../data';
import { useWorkspace } from '../lib/context';
import { useResource } from '../lib/useResource';
import { LoadError, PageHeader, Panel, SaveBar } from '../parts/common';

const themes: { value: ThemeChoice, label: string, icon: ReactNode }[] = [
  { value: 'light', label: 'Light', icon: <SunIcon /> },
  { value: 'dark', label: 'Dark', icon: <MoonIcon /> },
  { value: 'system', label: 'System', icon: <MonitorIcon /> },
];

const densities: { value: Density, label: string, description: string }[] = [
  { value: 'compact', label: 'Compact', description: 'More rows on screen, smaller gaps.' },
  { value: 'default', label: 'Default', description: 'Balanced for most screens.' },
  { value: 'comfortable', label: 'Comfortable', description: 'Larger gaps, easier to scan.' },
];

const placeholderAppearance: AppearanceSettings = { theme: 'system', accent: accentPresets[0].value, density: 'default' };

const isPreset = (color: string) => accentPresets.some((preset) => preset.value === color);

interface CustomColorProps {
  accent: string
  disabled: boolean
  onChange(color: string): void
}

function CustomColor({ accent, disabled, onChange }: CustomColorProps) {
  const fieldId = useId();
  const custom = !isPreset(accent);

  return (
    <Popover placement='bottom-start'>
      <PopoverTrigger asChild>
        <Button type='button' size='sm' variant='secondary' appearance={custom ? 'ghost' : 'transparent'} disabled={disabled} aria-pressed={custom} className='workspaceCustomColor'>
          <ColorSwatch size='xs' color={accent} />
          Custom
        </Button>
      </PopoverTrigger>
      <PopoverContent role='dialog' aria-label='Custom accent color'>
        <ColorPicker value={accent} onChangeValue={onChange}>
          <div className='workspacePicker'>
            <ColorArea className='workspacePickerArea'>
              <ColorAreaThumb />
              <ColorAreaInput axis='x' aria-label='Saturation' />
              <ColorAreaInput axis='y' aria-label='Brightness' />
            </ColorArea>
            <ColorSlider channel='hue'>
              <ColorSliderTrack />
              <SliderThumb>
                <SliderThumbInput aria-label='Hue' />
                <ColorSliderThumb />
              </SliderThumb>
            </ColorSlider>
            <div className='workspacePickerRow'>
              <ColorSwatch size='sm' />
              <div className='workspaceField'>
                <Label size='sm' htmlFor={fieldId} className='workspaceVisuallyHidden'>Hex color</Label>
                <ColorField size='sm' value={accent} onChangeValue={(color) => { if (color !== '') onChange(color); }}>
                  <ColorFieldInput id={fieldId} placeholder='#rrggbb' className='workspaceNumeric' />
                </ColorField>
              </div>
            </div>
          </div>
        </ColorPicker>
      </PopoverContent>
    </Popover>
  );
}

function Preview({ settings }: { settings: AppearanceSettings }) {
  const style = { '--workspace-accent': settings.accent } as CSSProperties;
  const themeClass = settings.theme === 'system' ? undefined : settings.theme;

  return (
    <div className='workspacePreviewColumn'>
      <Text textStyle='caption' className='workspaceMuted'>Preview</Text>
      <div className={themeClass ? `workspacePreview ${themeClass}` : 'workspacePreview'} style={style} data-density={settings.density} aria-label='Preview of the chosen appearance' role='img'>
        <Card size='sm' appearance='transparent' className='workspacePreviewCard'>
          <div className='workspacePerson'>
            <Avatar size='sm' aria-hidden='true'><AvatarFallback>HL</AvatarFallback></Avatar>
            <div className='workspacePersonText'>
              <Text textStyle='label'>Quarterly planning</Text>
              <Text textStyle='caption' className='workspaceMuted'>Updated 5 min ago</Text>
            </div>
            <Badge appearance='ghost' variant='info' className='workspaceBadgeSm workspacePreviewBadge'>Draft</Badge>
          </div>
          <div className='workspaceStack'>
            <div className='workspaceSplit'>
              <Text textStyle='caption'>Progress</Text>
              <Text textStyle='caption' className='workspaceMuted workspaceNumeric'>64%</Text>
            </div>
            <Progress size='sm' value={64} aria-hidden='true'><ProgressTrack /></Progress>
          </div>
          <div className='workspaceSplit'>
            <Text textStyle='caption'>Notify watchers</Text>
            <Switch size='sm'>
              <SwitchInput defaultChecked tabIndex={-1} aria-hidden='true' />
              <SwitchIndicator />
            </Switch>
          </div>
          <div className='workspaceSplit'>
            <Link href='#preview' tabIndex={-1} className='workspaceSmallLink' onClick={(event) => event.preventDefault()}>View history</Link>
            <Button type='button' size='sm' tabIndex={-1}>Publish</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

interface AppearanceFormProps {
  initial: AppearanceSettings
  loading: boolean
  onSaved(settings: AppearanceSettings): void
}

function AppearanceForm({ initial, loading, onSaved }: AppearanceFormProps) {
  const { api, notify } = useWorkspace();
  const id = useId();
  const [saved, setSaved] = useState(initial);
  const [settings, setSettings] = useState(initial);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(settings) !== JSON.stringify(saved);

  const change = (patch: Partial<AppearanceSettings>) => setSettings({ ...settings, ...patch });

  const save = async () => {
    setSaving(true);
    try {
      const next = await api.saveAppearance(settings);
      setSaved(next);
      onSaved(next);
      notify({ tone: 'success', title: 'Appearance saved', description: 'Applies to every device you sign in on.' });
    } catch (error) {
      notify({ tone: 'error', title: 'Appearance not saved', description: error instanceof Error ? error.message : undefined, action: { label: 'Try again', onAction: save } });
    }
    setSaving(false);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    save();
  };

  return (
    <form noValidate onSubmit={submit} className='workspaceSections' aria-busy={loading || undefined}>
      <div className='workspaceAppearance'>
        <div className='workspaceSections'>
          <Panel title='Theme' description='Illustrative: the preview follows it, the docs page keeps its own.'>
            <Skeleton asChild loading={loading}>
              <SegmentedControl size='sm' name={`${id}-theme`} value={settings.theme} onChangeValue={(theme) => change({ theme })} aria-label='Theme' className='workspaceThemeControl'>
                {themes.map((theme) => (
                  <SegmentedControlItem key={theme.value} value={theme.value}>
                    <SegmentedControlItemInput />
                    <Icon size='sm'>{theme.icon}</Icon>
                    {theme.label}
                  </SegmentedControlItem>
                ))}
                <SegmentedControlIndicator />
              </SegmentedControl>
            </Skeleton>
          </Panel>

          <Panel title='Accent color' description='Used for buttons, links, switches and selection.'>
            <Skeleton asChild loading={loading}>
              <div className='workspaceAccentRow'>
                <ColorSwatchPicker
                  name={`${id}-accent`}
                  aria-label='Preset accents'
                  size='sm'
                  value={isPreset(settings.accent) ? settings.accent : ''}
                  onChangeValue={(accent) => change({ accent })}
                >
                  {accentPresets.map((preset) => <ColorSwatchPickerItem key={preset.value} value={preset.value} aria-label={preset.name} />)}
                </ColorSwatchPicker>
                <CustomColor accent={settings.accent} disabled={loading} onChange={(accent) => change({ accent })} />
              </div>
            </Skeleton>
          </Panel>

          <Panel title='Density' description='How much room lists and tables get.'>
            <Fieldset disabled={loading}>
              <FieldsetLegend className='workspaceVisuallyHidden'>Density</FieldsetLegend>
              <div className='workspaceRadioList'>
                {densities.map((density) => (
                  <div key={density.value} className='workspaceRadioRow workspaceRadioRowTop'>
                    <Radio
                      size='sm'
                      id={`${id}-${density.value}`}
                      name={`${id}-density`}
                      value={density.value}
                      checked={settings.density === density.value}
                      aria-describedby={`${id}-${density.value}-description`}
                      onChange={() => change({ density: density.value })}
                    />
                    <span className='workspaceStack'>
                      <label htmlFor={`${id}-${density.value}`}><Text textStyle='label'>{density.label}</Text></label>
                      <Text id={`${id}-${density.value}-description`} textStyle='caption' className='workspaceMuted'>{density.description}</Text>
                    </span>
                  </div>
                ))}
              </div>
            </Fieldset>
          </Panel>
        </div>
        <Preview settings={settings} />
      </div>
      <SaveBar dirty={dirty} saving={saving} onDiscard={() => setSettings(saved)} />
    </form>
  );
}

export function AppearancePage() {
  const { state, retry, update } = useResource('appearance');

  return (
    <>
      <PageHeader title='Appearance' description='Make the workspace feel like yours. Only you see these settings.' />
      {state.status === 'error' && <LoadError title='Could not load appearance settings' message={state.message} onRetry={retry} />}
      {state.status !== 'error' && (
        <AppearanceForm
          key={state.status}
          initial={state.status === 'ready' ? state.data : placeholderAppearance}
          loading={state.status === 'loading'}
          onSaved={update}
        />
      )}
    </>
  );
}
