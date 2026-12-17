import { useEffect, useId, useState, type FormEvent } from 'react';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  FileField,
  FileFieldInput,
  FileFieldTarget,
  FileFieldTrigger,
  HelperText,
  Label,
  PhoneField,
  PhoneFieldInput,
  PhoneFieldSelect,
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
  Skeleton,
  Text,
  TextArea,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';
import { isEmail, type Profile } from '../data';
import { useWorkspace } from '../lib/context';
import { initialsOf } from '../lib/format';
import { useResource } from '../lib/useResource';
import { LoadError, PageHeader, Panel, SaveBar } from '../parts/common';
import { SearchCombobox } from '../parts/SearchCombobox';

const BIO_LIMIT = 240;

const timeZones = [
  { value: 'America/Los_Angeles', label: 'Pacific Time', offset: 'GMT−8' },
  { value: 'America/Denver', label: 'Mountain Time', offset: 'GMT−7' },
  { value: 'America/Chicago', label: 'Central Time', offset: 'GMT−6' },
  { value: 'America/New_York', label: 'Eastern Time', offset: 'GMT−5' },
  { value: 'America/Sao_Paulo', label: 'São Paulo', offset: 'GMT−3' },
  { value: 'Europe/London', label: 'London', offset: 'GMT+0' },
  { value: 'Europe/Lisbon', label: 'Lisbon', offset: 'GMT+0' },
  { value: 'Europe/Berlin', label: 'Berlin', offset: 'GMT+1' },
  { value: 'Europe/Athens', label: 'Athens', offset: 'GMT+2' },
  { value: 'Asia/Dubai', label: 'Dubai', offset: 'GMT+4' },
  { value: 'Asia/Kolkata', label: 'India', offset: 'GMT+5:30' },
  { value: 'Asia/Singapore', label: 'Singapore', offset: 'GMT+8' },
  { value: 'Asia/Tokyo', label: 'Tokyo', offset: 'GMT+9' },
  { value: 'Australia/Sydney', label: 'Sydney', offset: 'GMT+11' },
];

const languages = [
  { value: 'en', label: 'English' },
  { value: 'de', label: 'Deutsch' },
  { value: 'es', label: 'Español' },
  { value: 'fr', label: 'Français' },
  { value: 'it', label: 'Italiano' },
  { value: 'nl', label: 'Nederlands' },
  { value: 'pl', label: 'Polski' },
  { value: 'pt', label: 'Português' },
  { value: 'tr', label: 'Türkçe' },
  { value: 'uk', label: 'Українська' },
  { value: 'ar', label: 'العربية' },
  { value: 'he', label: 'עברית' },
  { value: 'hi', label: 'हिन्दी' },
  { value: 'ja', label: '日本語' },
  { value: 'ko', label: '한국어' },
  { value: 'zh-Hans', label: '简体中文' },
  { value: 'zh-Hant', label: '繁體中文' },
];

const phoneCountries = ['US', 'GB', 'DE', 'FR', 'PT', 'ES', 'NL', 'JP'] as const;

const placeholderProfile: Profile = {
  name: 'Loading name',
  email: 'loading@example.com',
  phone: '',
  timeZone: 'Europe/Lisbon',
  language: 'en',
  bio: '',
  photo: '',
};

interface Errors {
  name?: string
  email?: string
}

const validate = (profile: Profile): Errors => ({
  name: profile.name.trim() === '' ? 'Enter your name so teammates can find you.' : undefined,
  email: isEmail(profile.email.trim()) ? undefined : 'Enter a full address, like name@company.com.',
});

interface ProfileFormProps {
  initial: Profile
  loading: boolean
  onSaved(profile: Profile): void
}

function ProfileForm({ initial, loading, onSaved }: ProfileFormProps) {
  const { api, notify } = useWorkspace();
  const id = useId();
  const [saved, setSaved] = useState(initial);
  const [profile, setProfile] = useState(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [revision, setRevision] = useState(0);
  const dirty = JSON.stringify(profile) !== JSON.stringify(saved);

  useEffect(() => () => {
    if (profile.photo.startsWith('blob:') && profile.photo !== saved.photo) URL.revokeObjectURL(profile.photo);
  }, [profile.photo, saved.photo]);

  const change = (patch: Partial<Profile>) => setProfile({ ...profile, ...patch });

  const changePhoto = (files: readonly File[]) => {
    const file = files[0];
    if (!file) return;
    change({ photo: URL.createObjectURL(file) });
  };

  const discard = () => {
    setProfile(saved);
    setErrors({});
    setRevision(revision + 1);
  };

  const save = async () => {
    setSaving(true);
    try {
      const next = await api.saveProfile(profile);
      setSaved(next);
      onSaved(next);
      notify({ tone: 'success', title: 'Profile saved', description: 'Teammates see the changes right away.' });
    } catch (error) {
      notify({
        tone: 'error',
        title: 'Profile not saved',
        description: error instanceof Error ? error.message : undefined,
        action: { label: 'Try again', onAction: save },
      });
    }
    setSaving(false);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = validate(profile);
    setErrors(next);
    const invalid = Object.entries(next).find(([, message]) => message !== undefined);
    if (invalid) {
      const element = event.currentTarget.elements.namedItem(invalid[0]);
      if (element instanceof HTMLElement) element.focus();
      return;
    }
    save();
  };

  return (
    <form noValidate onSubmit={submit} className='workspaceSections' aria-busy={loading || undefined}>
      <Panel title='Photo' description='Shown on comments, mentions and in the member list.'>
        <FileField accept='image/*' onChangeFiles={changePhoto} disabled={loading}>
          <FileFieldTarget className='workspacePhotoRow'>
            <Skeleton asChild loading={loading} className='workspaceRound'>
              <Avatar size='xl' aria-hidden='true'>
                {profile.photo !== '' && <AvatarImage src={profile.photo} alt='' />}
                <AvatarFallback>{initialsOf(profile.name, profile.email)}</AvatarFallback>
              </Avatar>
            </Skeleton>
            <div className='workspaceStack'>
              <div className='workspaceActions'>
                <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
                  <FileFieldInput name='photo' />
                  {profile.photo === '' ? 'Upload photo' : 'Replace photo'}
                </FileFieldTrigger>
                {profile.photo !== '' && (
                  <Button type='button' size='sm' variant='secondary' appearance='transparent' onClick={() => change({ photo: '' })}>Remove</Button>
                )}
              </div>
              <Text textStyle='caption' className='workspaceMuted'>PNG or JPG, at least 256 × 256. Or drop an image here.</Text>
            </div>
          </FileFieldTarget>
        </FileField>
      </Panel>

      <Panel title='Personal details' description='Your email is also where sign-in codes are sent.'>
        <div className='workspaceFormGrid' key={revision}>
          <div className='workspaceField'>
            <Label size='sm' htmlFor={`${id}-name`}>Full name</Label>
            <Skeleton asChild loading={loading}>
              <TextField size='sm'>
                <TextFieldInput
                  id={`${id}-name`}
                  name='name'
                  autoComplete='name'
                  placeholder='Your name'
                  value={profile.name}
                  aria-invalid={errors.name !== undefined || undefined}
                  aria-describedby={errors.name ? `${id}-name-error` : undefined}
                  onChange={(event) => {
                    setErrors({ ...errors, name: undefined });
                    change({ name: event.target.value });
                  }}
                />
              </TextField>
            </Skeleton>
            {errors.name && <HelperText id={`${id}-name-error`} invalid>{errors.name}</HelperText>}
          </div>
          <div className='workspaceField'>
            <Label size='sm' htmlFor={`${id}-email`}>Email</Label>
            <Skeleton asChild loading={loading}>
              <TextField size='sm'>
                <TextFieldInput
                  id={`${id}-email`}
                  name='email'
                  type='email'
                  autoComplete='email'
                  value={profile.email}
                  aria-invalid={errors.email !== undefined || undefined}
                  aria-describedby={errors.email ? `${id}-email-error` : undefined}
                  onChange={(event) => {
                    setErrors({ ...errors, email: undefined });
                    change({ email: event.target.value });
                  }}
                />
              </TextField>
            </Skeleton>
            {errors.email && <HelperText id={`${id}-email-error`} invalid>{errors.email}</HelperText>}
          </div>
          <div className='workspaceField'>
            <Label size='sm' htmlFor={`${id}-phone`}>Phone</Label>
            <Skeleton asChild loading={loading}>
              <PhoneField size='sm' defaultValue={profile.phone} defaultCountry='PT' onChangeValue={(phone) => change({ phone })}>
                <PhoneFieldSelect>
                  <SelectCombobox aria-label='Country code'>
                    <SelectValue />
                    <SelectIcon><ChevronDownIcon /></SelectIcon>
                  </SelectCombobox>
                  <SelectListbox>
                    {phoneCountries.map((country) => <SelectOption key={country} value={country}>{country}</SelectOption>)}
                  </SelectListbox>
                </PhoneFieldSelect>
                <PhoneFieldInput id={`${id}-phone`} name='phone' autoComplete='tel' aria-describedby={`${id}-phone-hint`} />
              </PhoneField>
            </Skeleton>
            <HelperText id={`${id}-phone-hint`}>Only used for account recovery.</HelperText>
          </div>
          <div className='workspaceField'>
            <Label size='sm' htmlFor={`${id}-zone`}>Time zone</Label>
            <Skeleton asChild loading={loading}>
              <Select size='sm' value={profile.timeZone} onChangeValue={(timeZone) => change({ timeZone: timeZone ?? profile.timeZone })}>
                <SelectCombobox id={`${id}-zone`}>
                  <SelectValue />
                  <SelectIcon><ChevronDownIcon /></SelectIcon>
                </SelectCombobox>
                <SelectListbox className='workspaceListbox'>
                  {timeZones.map((zone) => (
                    <SelectOption key={zone.value} value={zone.value}>
                      <span className='workspaceOptionRow'>
                        <span className='workspaceTruncate'>{zone.label}</span>
                        <span className='workspaceMuted workspaceNumeric'>{zone.offset}</span>
                      </span>
                    </SelectOption>
                  ))}
                </SelectListbox>
              </Select>
            </Skeleton>
          </div>
          <div className='workspaceField'>
            <Label size='sm' htmlFor={`${id}-language`}>Language</Label>
            <Skeleton asChild loading={loading}>
              <div>
                <SearchCombobox
                  id={`${id}-language`}
                  options={languages}
                  value={profile.language}
                  onChangeValue={(language) => change({ language: language === '' ? profile.language : language })}
                  placeholder='Search languages'
                  triggerLabel='Show languages'
                  listLabel='Languages'
                />
              </div>
            </Skeleton>
          </div>
          <div className='workspaceField workspaceFieldWide'>
            <Label size='sm' htmlFor={`${id}-bio`}>Bio</Label>
            <Skeleton asChild loading={loading}>
              <TextArea
                id={`${id}-bio`}
                name='bio'
                size='sm'
                rows={3}
                maxLength={BIO_LIMIT}
                placeholder={loading ? undefined : 'A sentence about what you work on'}
                value={profile.bio}
                aria-describedby={`${id}-bio-count`}
                onChange={(event) => change({ bio: event.currentTarget.value })}
              />
            </Skeleton>
            <HelperText id={`${id}-bio-count`} className='workspaceNumeric'>{profile.bio.length} / {BIO_LIMIT} characters</HelperText>
          </div>
        </div>
      </Panel>

      <SaveBar dirty={dirty} saving={saving} onDiscard={discard} />
    </form>
  );
}

export function ProfilePage() {
  const { state, retry, update } = useResource('profile');

  return (
    <>
      <PageHeader title='Profile' description='How you appear to people in your workspace.' />
      {state.status === 'error' && <LoadError title='Could not load your profile' message={state.message} onRetry={retry} />}
      {state.status !== 'error' && (
        <ProfileForm
          key={state.status}
          initial={state.status === 'ready' ? state.data : placeholderProfile}
          loading={state.status === 'loading'}
          onSaved={update}
        />
      )}
    </>
  );
}
