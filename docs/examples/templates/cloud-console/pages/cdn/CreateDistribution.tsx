import { useId, useState, type FormEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Button,
  Fieldset,
  FieldsetLegend,
  Heading,
  HelperText,
  Label,
  Radio,
  SelectOption,
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { BoxIcon, CircleAlertIcon, LinkIcon, ServerIcon } from '@vega-ui/icons';
import { newConfig, priceClasses, ttlUnits, type Distribution, type OriginKind, type PriceClass, type TtlUnit } from '../../cdn';
import { useConsole } from '../../lib/context';
import { useClusters, useLive } from '../../lib/store';
import { CloseButton } from '../../parts/common';
import { Segmented, SwitchRow, TokenInput } from '../../parts/controls';
import { NumberInput, SelectField } from '../../parts/fields';
import { ResponsiveDialog } from '../../parts/ResponsiveDialog';

const DOMAIN_PATTERN = /^(?=.{1,253}$)([a-z0-9¡-￿]([a-z0-9¡-￿-]{0,61}[a-z0-9¡-￿])?\.)+[a-z¡-￿]{2,}$/i;

export const domainProblem = (value: string) => (DOMAIN_PATTERN.test(value) ? '' : 'Use a domain like assets.example, without https:// or a path.');

const originKinds: { id: OriginKind, label: string, description: string, icon: typeof ServerIcon }[] = [
  { id: 'service', label: 'Cluster service', description: 'A service exposed by one of your clusters', icon: ServerIcon },
  { id: 'bucket', label: 'Storage bucket', description: 'Static files from object storage', icon: BoxIcon },
  { id: 'url', label: 'Custom URL', description: 'Any HTTPS origin on the internet', icon: LinkIcon },
];

const steps = ['Origin', 'Domains & TLS', 'Defaults'];

interface Draft {
  kind: OriginKind
  service: string
  bucket: string
  url: string
  domain: string
  aliases: string[]
  certificate: 'managed' | 'custom'
  minTls: '1.0' | '1.2' | '1.3'
  ttl: number
  unit: TtlUnit
  compression: boolean
  http3: boolean
  priceClass: PriceClass
}

const originProblem = (draft: Draft) => {
  if (draft.kind === 'service' && draft.service === '') return 'Choose a service.';
  if (draft.kind === 'bucket' && !/^[a-z0-9][a-z0-9.-]{2,62}$/.test(draft.bucket)) return 'Bucket names use 3–63 lowercase letters, digits, dots and dashes.';
  if (draft.kind === 'url' && !/^https:\/\/[^\s/]+\.[^\s/]+/.test(draft.url)) return 'Use an https:// address.';
  return '';
};

interface CreateDistributionDialogProps {
  open: boolean
  onChangeOpen(open: boolean): void
  onCreated(distribution: Distribution): void
}

export function CreateDistributionDialog({ open, onChangeOpen, onCreated }: CreateDistributionDialogProps) {
  const { cdn, notify } = useConsole();
  const { tick } = useLive();
  const clusters = useClusters();
  const id = useId();
  const [step, setStep] = useState(0);
  const [showErrors, setShowErrors] = useState(false);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');
  const [draft, setDraft] = useState<Draft>({
    kind: 'service',
    service: '',
    bucket: '',
    url: '',
    domain: '',
    aliases: [],
    certificate: 'managed',
    minTls: '1.2',
    ttl: 1,
    unit: 'h',
    compression: true,
    http3: true,
    priceClass: 'all',
  });

  const services = clusters.slice(0, 12).flatMap((cluster) => [`${cluster.name} / web-frontend:443`, `${cluster.name} / api-gateway:443`]);
  const change = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }));
  const origin = originProblem(draft);
  const domain = domainProblem(draft.domain);
  const problems = [origin, domain, ''];

  const next = () => {
    if (problems[step] !== '') {
      setShowErrors(true);
      return;
    }
    setShowErrors(false);
    setStep(step + 1);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (step < steps.length - 1) {
      next();
      return;
    }
    setPending(true);
    setFailure('');
    const address = draft.kind === 'service' ? draft.service : draft.kind === 'bucket' ? `${draft.bucket}.storage.example` : draft.url;
    const base = newConfig(draft.domain, address, draft.kind);
    const config = {
      ...base,
      domains: [draft.domain, ...draft.aliases].map((name) => ({ name, state: 'pending' as const })),
      certificate: draft.certificate,
      minTls: draft.minTls,
      gzip: draft.compression,
      brotli: draft.compression,
      http3: draft.http3,
      priceClass: draft.priceClass,
      cache: base.cache.map((rule) => (rule.pattern === '/*' ? { ...rule, ttl: draft.ttl, unit: draft.unit } : rule)),
    };
    try {
      const created = await cdn.create(draft.domain, config, tick);
      setPending(false);
      onChangeOpen(false);
      notify({ tone: 'success', title: `${draft.domain} is deploying`, description: 'Edge locations pick up the configuration over the next minutes.' });
      onCreated(created);
    } catch (error) {
      setPending(false);
      setFailure(error instanceof Error ? error.message : 'The distribution was not created.');
    }
  };

  return (
    <ResponsiveDialog open={open} onChangeOpen={onChangeOpen} aria-labelledby={`${id}-title`} className='cloudConsoleDialogWide'>
      <form noValidate onSubmit={submit} className='cloudConsoleWizardDialog'>
        <div className='cloudConsoleDialogHeader'>
          <div className='cloudConsoleStack'>
            <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>Step {step + 1} of {steps.length} · {steps[step]}</Text>
            <Heading id={`${id}-title`} as='h2' textStyle='title'>New distribution</Heading>
          </div>
          <CloseButton type='button' onClick={() => onChangeOpen(false)} />
        </div>
        <ol className='cloudConsoleMiniSteps' aria-label='Steps'>
          {steps.map((label, index) => <li key={label} data-state={index < step ? 'done' : index === step ? 'current' : 'next'} aria-current={index === step ? 'step' : undefined}>{label}</li>)}
        </ol>
        <div className='cloudConsoleDialogBody'>
          {step === 0 && (
            <>
              <Fieldset className='cloudConsoleFieldset'>
                <FieldsetLegend className='cloudConsoleLegendText'>Origin type</FieldsetLegend>
                <div className='cloudConsoleChoiceGrid'>
                  {originKinds.map((item) => {
                    const KindIcon = item.icon;
                    return (
                      <label key={item.id} className='cloudConsoleChoice cloudConsoleChoiceCard' data-checked={draft.kind === item.id || undefined}>
                        <Radio size='sm' name={`${id}-kind`} value={item.id} checked={draft.kind === item.id} onChange={() => change({ kind: item.id })} />
                        <span className='cloudConsoleStack cloudConsoleShrink'>
                          <Text textStyle='label-sm'><KindIcon width='1em' height='1em' aria-hidden='true' className='cloudConsoleInlineIcon' /> {item.label}</Text>
                          <Text textStyle='caption' className='cloudConsoleMuted'>{item.description}</Text>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </Fieldset>
              <div className='cloudConsoleField'>
                <Label size='sm' htmlFor={`${id}-origin`}>{draft.kind === 'service' ? 'Service' : draft.kind === 'bucket' ? 'Bucket' : 'Origin URL'}</Label>
                {draft.kind === 'service' && (
                  <SelectField<string> id={`${id}-origin`} placeholder='Choose a service' value={draft.service || null} onChangeValue={(value) => change({ service: value ?? '' })} className='cloudConsoleWide'>
                    {services.map((service) => <SelectOption key={service} value={service}>{service}</SelectOption>)}
                  </SelectField>
                )}
                {draft.kind !== 'service' && (
                  <TextField size='sm'>
                    <TextFieldInput
                      id={`${id}-origin`}
                      value={draft.kind === 'bucket' ? draft.bucket : draft.url}
                      placeholder={draft.kind === 'bucket' ? 'media-assets' : 'https://origin.example'}
                      spellCheck={false}
                      autoComplete='off'
                      aria-invalid={(showErrors && origin !== '') || undefined}
                      aria-describedby={`${id}-origin-hint`}
                      onChange={(event) => change(draft.kind === 'bucket' ? { bucket: event.target.value.toLowerCase() } : { url: event.target.value })}
                    />
                  </TextField>
                )}
                <HelperText id={`${id}-origin-hint`} size='sm' invalid={showErrors && origin !== ''}>{showErrors && origin !== '' ? origin : 'The edge fetches objects from here on a cache miss.'}</HelperText>
              </div>
            </>
          )}
          {step === 1 && (
            <>
              <div className='cloudConsoleField'>
                <Label size='sm' htmlFor={`${id}-domain`}>Primary domain</Label>
                <TextField size='sm'>
                  <TextFieldInput id={`${id}-domain`} value={draft.domain} placeholder='assets.example' spellCheck={false} autoComplete='off' aria-invalid={(showErrors && domain !== '') || undefined} aria-describedby={`${id}-domain-hint`} onChange={(event) => change({ domain: event.target.value.toLowerCase().trim() })} />
                </TextField>
                <HelperText id={`${id}-domain-hint`} size='sm' invalid={showErrors && domain !== ''}>{showErrors && domain !== '' ? domain : 'You verify it with a DNS record after creating.'}</HelperText>
              </div>
              <TokenInput label='Additional domains' values={draft.aliases} placeholder='www.assets.example' hint='Press Enter to add. Each one needs its own DNS record.' validate={domainProblem} onChange={(aliases) => change({ aliases })} />
              <Segmented label='Certificate' value={draft.certificate} options={[{ value: 'managed', label: 'Managed' }, { value: 'custom', label: 'Upload later' }]} onChange={(certificate) => change({ certificate })} />
              <Segmented label='Minimum TLS version' value={draft.minTls} options={[{ value: '1.0', label: '1.0' }, { value: '1.2', label: '1.2' }, { value: '1.3', label: '1.3' }]} onChange={(minTls) => change({ minTls })} />
            </>
          )}
          {step === 2 && (
            <>
              <div className='cloudConsoleFieldGrid'>
                <div className='cloudConsoleField'>
                  <Label size='sm' htmlFor={`${id}-ttl`}>Default cache time</Label>
                  <NumberInput id={`${id}-ttl`} label='Default cache time' min={0} max={365} value={draft.ttl} onChangeValue={(value) => change({ ttl: Number.isNaN(value) ? 0 : value })} />
                </div>
                <div className='cloudConsoleField'>
                  <Label size='sm' htmlFor={`${id}-unit`}>Unit</Label>
                  <SelectField<TtlUnit> id={`${id}-unit`} value={draft.unit} onChangeValue={(value) => value && change({ unit: value })} className='cloudConsoleWide'>
                    {ttlUnits.map((unit) => <SelectOption key={unit.id} value={unit.id}>{unit.label}</SelectOption>)}
                  </SelectField>
                </div>
              </div>
              <SwitchRow label='Compression' description='Gzip and Brotli for text responses' checked={draft.compression} onChange={(compression) => change({ compression })} />
              <SwitchRow label='HTTP/3' description='Faster connections on lossy mobile networks' checked={draft.http3} onChange={(http3) => change({ http3 })} />
              <Fieldset className='cloudConsoleFieldset'>
                <FieldsetLegend className='cloudConsoleLegendText'>Edge locations</FieldsetLegend>
                <div className='cloudConsoleChoiceList'>
                  {priceClasses.map((item) => (
                    <label key={item.id} className='cloudConsoleChoice' data-checked={draft.priceClass === item.id || undefined}>
                      <Radio size='sm' name={`${id}-price`} value={item.id} checked={draft.priceClass === item.id} onChange={() => change({ priceClass: item.id })} />
                      <span className='cloudConsoleStack cloudConsoleShrink'>
                        <Text textStyle='label-sm'>{item.label}</Text>
                        <Text textStyle='caption' className='cloudConsoleMuted'>{item.description}</Text>
                      </span>
                      <Text textStyle='caption' className='cloudConsoleNumeric cloudConsoleMuted cloudConsoleNoWrap'>{item.pops} locations</Text>
                    </label>
                  ))}
                </div>
              </Fieldset>
            </>
          )}
          {failure && (
            <Alert variant='error' role='alert'>
              <AlertIcon><CircleAlertIcon /></AlertIcon>
              <AlertContent>
                <Text>Distribution not created</Text>
                <Text textStyle='body-sm'>{failure}</Text>
              </AlertContent>
            </Alert>
          )}
        </div>
        <div className='cloudConsoleDialogFooter'>
          {step > 0 && <Button type='button' size='sm' variant='secondary' appearance='ghost' onClick={() => setStep(step - 1)}>Back</Button>}
          <Button type='submit' size='sm' disabled={pending}>
            {step < steps.length - 1 ? 'Continue' : pending ? 'Creating…' : failure ? 'Try again' : 'Create distribution'}
          </Button>
        </div>
      </form>
    </ResponsiveDialog>
  );
}
