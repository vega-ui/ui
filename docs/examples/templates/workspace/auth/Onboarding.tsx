import { useId, useState, type FormEvent } from 'react';
import {
  Button,
  CheckboxCard,
  CheckboxCardContent,
  CheckboxCardControl,
  CheckboxCardControlInput,
  CheckboxCardDescription,
  CheckboxCardTitle,
  CheckboxCheckedIcon,
  CheckboxIndicator,
  Fieldset,
  FieldsetLegend,
  HelperText,
  Icon,
  Label,
  Progress,
  ProgressTrack,
  Radio,
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { CheckIcon, CircleCheckIcon } from '@vega-ui/icons';
import { slugOf, type OnboardingAnswers } from '../data';
import { useWorkspace } from '../lib/context';
import { SearchCombobox } from '../parts/SearchCombobox';
import { AuthLayout } from './AuthLayout';

const STEPS = 3;

const teamSizes = [
  { value: 'solo', label: 'Just me' },
  { value: 'small', label: '2–10 people' },
  { value: 'medium', label: '11–50 people' },
  { value: 'large', label: '51–250 people' },
  { value: 'enterprise', label: 'More than 250' },
];

const interests = [
  { value: 'projects', title: 'Projects', description: 'Plan work and track progress.' },
  { value: 'docs', title: 'Docs', description: 'Write specs and share notes.' },
  { value: 'automation', title: 'Automation', description: 'Run tasks on a schedule.' },
  { value: 'analytics', title: 'Analytics', description: 'Dashboards for every team.' },
  { value: 'support', title: 'Support', description: 'Answer customer questions.' },
  { value: 'api', title: 'API', description: 'Build on top of your data.' },
];

export const countries = [
  'Argentina', 'Australia', 'Austria', 'Belgium', 'Brazil', 'Canada', 'Chile', 'Czechia', 'Denmark', 'Egypt',
  'Finland', 'France', 'Germany', 'Greece', 'India', 'Indonesia', 'Ireland', 'Italy', 'Japan', 'Kenya',
  'Mexico', 'Netherlands', 'New Zealand', 'Nigeria', 'Norway', 'Poland', 'Portugal', 'Singapore', 'South Korea', 'Spain',
  'Sweden', 'Switzerland', 'Turkey', 'United Arab Emirates', 'United Kingdom', 'United States', 'Vietnam',
].map((name) => ({ value: name, label: name }));

const stepTitles = ['Name your workspace', 'Tell us about your team', 'What will you use it for?'];
const stepDescriptions = [
  'You can change both later in workspace settings.',
  'We use this to suggest a plan and sensible defaults.',
  'Pick any. We will set up starter templates for them.',
];

interface Errors {
  workspace?: string
  slug?: string
  teamSize?: string
  country?: string
}

const validate = (step: number, answers: OnboardingAnswers): Errors => {
  if (step === 0) {
    return {
      workspace: answers.workspace.trim() === '' ? 'Enter a name for the workspace.' : undefined,
      slug: /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(answers.slug) ? undefined : 'Use lowercase letters, digits and hyphens.',
    };
  }
  if (step === 1) {
    return {
      teamSize: answers.teamSize === '' ? 'Choose the size of your team.' : undefined,
      country: answers.country === '' ? 'Choose a country from the list.' : undefined,
    };
  }
  return {};
};

const hasErrors = (errors: Errors) => Object.values(errors).some((message) => message !== undefined);

export function Onboarding({ email, onDone }: { email: string, onDone(): void }) {
  const { api } = useWorkspace();
  const id = useId();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<OnboardingAnswers>({ workspace: '', slug: '', teamSize: '', country: '', interests: ['projects'] });
  const [slugEdited, setSlugEdited] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [finished, setFinished] = useState(false);

  const change = (patch: Partial<OnboardingAnswers>) => setAnswers({ ...answers, ...patch });

  const changeName = (workspace: string) => {
    setErrors({ ...errors, workspace: undefined });
    if (slugEdited) {
      change({ workspace });
      return;
    }
    change({ workspace, slug: slugOf(workspace) });
  };

  const toggleInterest = (value: string, checked: boolean) => {
    const others = answers.interests.filter((item) => item !== value);
    change({ interests: checked ? [...others, value] : others });
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = validate(step, answers);
    setErrors(next);
    if (hasErrors(next)) return;

    if (step < STEPS - 1) {
      setStep(step + 1);
      return;
    }

    setSaving(true);
    await api.completeOnboarding(answers);
    setSaving(false);
    setFinished(true);
  };

  if (finished) {
    return (
      <AuthLayout titleId={`${id}-done`} title={`${answers.workspace} is ready`} description={`Signed in as ${email}. Invite your team next, it takes a minute.`}>
        <div className='workspaceDone'>
          <span className='workspaceDoneIcon' aria-hidden='true'><Icon size='lg'><CircleCheckIcon /></Icon></span>
          <Text textStyle='body-sm' className='workspaceMuted workspaceBreak'>Your address is workspace.app/{answers.slug}</Text>
        </div>
        <Button size='sm' onClick={onDone}>Open workspace</Button>
      </AuthLayout>
    );
  }

  const progressLabel = `Step ${step + 1} of ${STEPS}`;
  let submitLabel = 'Continue';
  if (step === STEPS - 1) submitLabel = saving ? 'Creating…' : 'Create workspace';

  return (
    <AuthLayout titleId={`${id}-title`} title={stepTitles[step]} description={stepDescriptions[step]} wide>
      <div className='workspaceStack'>
        <Text id={`${id}-progress`} textStyle='caption' className='workspaceMuted'>{progressLabel}</Text>
        <Progress size='sm' value={((step + 1) / STEPS) * 100} aria-labelledby={`${id}-progress`} aria-valuetext={progressLabel}>
          <ProgressTrack />
        </Progress>
      </div>
      <form noValidate onSubmit={submit} className='workspaceForm' aria-labelledby={`${id}-title`}>
        {step === 0 && (
          <>
            <div className='workspaceField'>
              <Label size='sm' htmlFor={`${id}-name`}>Workspace name</Label>
              <TextField size='sm'>
                <TextFieldInput
                  id={`${id}-name`}
                  name='workspace'
                  placeholder='Harbor Labs'
                  autoComplete='organization'
                  value={answers.workspace}
                  aria-invalid={errors.workspace !== undefined || undefined}
                  aria-describedby={errors.workspace ? `${id}-name-error` : undefined}
                  onChange={(event) => changeName(event.target.value)}
                />
              </TextField>
              {errors.workspace && <HelperText id={`${id}-name-error`} invalid>{errors.workspace}</HelperText>}
            </div>
            <div className='workspaceField'>
              <Label size='sm' htmlFor={`${id}-slug`}>Workspace URL</Label>
              <TextField size='sm'>
                <Text textStyle='body-sm' aria-hidden='true' className='workspaceAffix workspaceAffixStart'>workspace.app/</Text>
                <TextFieldInput
                  id={`${id}-slug`}
                  name='slug'
                  spellCheck={false}
                  placeholder='harbor-labs'
                  value={answers.slug}
                  className='workspaceAffixInput'
                  aria-invalid={errors.slug !== undefined || undefined}
                  aria-describedby={`${id}-slug-hint`}
                  onChange={(event) => {
                    setSlugEdited(true);
                    setErrors({ ...errors, slug: undefined });
                    change({ slug: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') });
                  }}
                />
              </TextField>
              <HelperText id={`${id}-slug-hint`} invalid={errors.slug !== undefined}>
                {errors.slug ?? 'Lowercase letters, digits and hyphens.'}
              </HelperText>
            </div>
          </>
        )}
        {step === 1 && (
          <>
            <Fieldset aria-describedby={errors.teamSize ? `${id}-size-error` : undefined}>
              <FieldsetLegend className='workspaceLegend'>Team size</FieldsetLegend>
              <div className='workspaceRadioList'>
                {teamSizes.map((size) => (
                  <div key={size.value} className='workspaceRadioRow'>
                    <Radio
                      size='sm'
                      id={`${id}-size-${size.value}`}
                      name='teamSize'
                      value={size.value}
                      checked={answers.teamSize === size.value}
                      aria-invalid={errors.teamSize !== undefined || undefined}
                      onChange={() => {
                        setErrors({ ...errors, teamSize: undefined });
                        change({ teamSize: size.value });
                      }}
                    />
                    <label htmlFor={`${id}-size-${size.value}`}><Text textStyle='body-sm'>{size.label}</Text></label>
                  </div>
                ))}
              </div>
              {errors.teamSize && <HelperText id={`${id}-size-error`} invalid>{errors.teamSize}</HelperText>}
            </Fieldset>
            <div className='workspaceField'>
              <Label size='sm' htmlFor={`${id}-country`}>Country</Label>
              <SearchCombobox
                id={`${id}-country`}
                options={countries}
                value={answers.country}
                onChangeValue={(country) => {
                  setErrors({ ...errors, country: undefined });
                  change({ country });
                }}
                placeholder='Search countries'
                triggerLabel='Show countries'
                listLabel='Countries'
                invalid={errors.country !== undefined}
                describedBy={`${id}-country-hint`}
              />
              <HelperText id={`${id}-country-hint`} invalid={errors.country !== undefined}>
                {errors.country ?? 'Sets the currency and where your data is stored.'}
              </HelperText>
            </div>
          </>
        )}
        {step === 2 && (
          <Fieldset>
            <FieldsetLegend className='workspaceVisuallyHidden'>Interests</FieldsetLegend>
            <div className='workspaceInterestGrid'>
              {interests.map((interest) => (
                <CheckboxCard key={interest.value} size='sm' orientation='horizontal'>
                  <CheckboxCardContent>
                    <CheckboxCardTitle>{interest.title}</CheckboxCardTitle>
                    <CheckboxCardDescription>{interest.description}</CheckboxCardDescription>
                  </CheckboxCardContent>
                  <CheckboxCardControl>
                    <CheckboxCardControlInput
                      name='interests'
                      value={interest.value}
                      checked={answers.interests.includes(interest.value)}
                      onChange={(event) => toggleInterest(interest.value, event.target.checked)}
                    />
                    <CheckboxIndicator>
                      <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
                    </CheckboxIndicator>
                  </CheckboxCardControl>
                </CheckboxCard>
              ))}
            </div>
          </Fieldset>
        )}
        <div className='workspaceSplit'>
          {step > 0 ? (
            <Button type='button' size='sm' variant='secondary' appearance='ghost' onClick={() => setStep(step - 1)}>Back</Button>
          ) : <span />}
          <Button type='submit' size='sm' disabled={saving}>{submitLabel}</Button>
        </div>
      </form>
    </AuthLayout>
  );
}
