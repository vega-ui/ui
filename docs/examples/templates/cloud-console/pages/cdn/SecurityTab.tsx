import { useId, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  Combobox,
  ComboboxIcon,
  ComboboxInput,
  ComboboxListbox,
  ComboboxTrigger,
  FileField,
  FileFieldInput,
  FileFieldTrigger,
  FileFieldValue,
  HelperText,
  Icon,
  Label,
  ListboxOption,
  SelectOption,
  Text,
  TextArea,
  TextField,
  TextFieldInput,
  Token,
  TokenGroup,
  TokenList,
  TokenRemove,
} from '@vega-ui/react';
import { ChevronDownIcon, KeyRoundIcon, PlusIcon, Trash2Icon, XIcon } from '@vega-ui/icons';
import { countries, invalidLines, isValidIpRange, type ConfigTabProps, type LimitAction, type RateLimit } from '../../cdn';
import { mediumDate } from '../../format';
import { CardHeader } from '../../parts/common';
import { Segmented, SliderField, SwitchRow } from '../../parts/controls';
import { NumberInput, SelectField } from '../../parts/fields';

const sensitivityLabels = ['Off', 'Low', 'Medium', 'High', 'Paranoid'];

const hstsOptions = [{ value: 86_400, label: '1 day' }, { value: 2_592_000, label: '30 days' }, { value: 31_536_000, label: '1 year' }, { value: 63_072_000, label: '2 years' }];

const limitActions: Record<LimitAction, string> = { block: 'Block', challenge: 'Challenge', log: 'Log only' };

const windows = [{ value: 10, label: '10 seconds' }, { value: 60, label: '1 minute' }, { value: 600, label: '10 minutes' }];

function IpList({ label, value, hint, onChange }: { label: string, value: string, hint: string, onChange(value: string): void }) {
  const id = useId();
  const bad = invalidLines(value, isValidIpRange);
  const invalid = bad.length > 0;

  return (
    <div className='cloudConsoleField'>
      <Label size='sm' htmlFor={id}>{label}</Label>
      <TextArea id={id} size='sm' rows={4} className='cloudConsoleMono' value={value} spellCheck={false} placeholder='198.51.100.0/24' aria-invalid={invalid || undefined} aria-describedby={`${id}-hint`} onChange={(event) => onChange(event.target.value)} />
      <HelperText id={`${id}-hint`} size='sm' invalid={invalid}>{invalid ? `${bad.length === 1 ? 'Line' : 'Lines'} ${bad.slice(0, 5).join(', ')}: use an IPv4 address or CIDR range.` : hint}</HelperText>
    </div>
  );
}

function CountryPicker({ values, onChange }: { values: string[], onChange(values: string[]): void }) {
  const id = useId();
  const [query, setQuery] = useState('');
  const text = query.trim().toLowerCase();
  const matches = countries.filter((name) => !values.includes(name) && (text === '' || name.toLowerCase().includes(text)));

  const add = (name: string | null) => {
    if (name === null) return;
    onChange([...values, name]);
    setQuery('');
  };

  return (
    <div className='cloudConsoleField'>
      <Label size='sm' htmlFor={id}>Countries</Label>
      {values.length > 0 && (
        <TokenGroup aria-label='Selected countries' size='sm'>
          <TokenList className='cloudConsoleTokenList'>
            {values.map((name) => (
              <Token key={name} value={name} className='cloudConsoleToken'>
                <span className='cloudConsoleTruncate'>{name}</span>
                <TokenRemove aria-label={`Remove ${name}`} onClick={() => onChange(values.filter((item) => item !== name))}>
                  <Icon><XIcon strokeWidth={2.5} /></Icon>
                </TokenRemove>
              </Token>
            ))}
          </TokenList>
        </TokenGroup>
      )}
      <Combobox size='sm' value={null} onChangeValue={add}>
        <TextField size='sm'>
          <ComboboxInput id={id} placeholder='Search countries' value={query} onChange={(event) => setQuery(event.target.value)} />
          <ComboboxTrigger square aria-label='Show countries'>
            <ComboboxIcon><ChevronDownIcon /></ComboboxIcon>
          </ComboboxTrigger>
        </TextField>
        <ComboboxListbox aria-label='Countries' className='cloudConsoleComboList'>
          {matches.map((name) => <ListboxOption key={name} value={name} label={name}>{name}</ListboxOption>)}
        </ComboboxListbox>
      </Combobox>
      {matches.length === 0 && query !== '' && <HelperText size='sm'>No country matches “{query}”.</HelperText>}
    </div>
  );
}

function LimitRow({ limit, onChange, onRemove }: { limit: RateLimit, onChange(patch: Partial<RateLimit>): void, onRemove(): void }) {
  const id = useId();
  const invalid = !limit.path.startsWith('/');

  return (
    <li className='cloudConsoleLimitRow'>
      <div className='cloudConsoleField'>
        <Label size='sm' htmlFor={`${id}-path`}>Path</Label>
        <TextField size='sm'>
          <TextFieldInput id={`${id}-path`} value={limit.path} className='cloudConsoleMono' spellCheck={false} aria-invalid={invalid || undefined} onChange={(event) => onChange({ path: event.target.value })} />
        </TextField>
      </div>
      <div className='cloudConsoleField'>
        <Label size='sm' htmlFor={`${id}-requests`}>Requests</Label>
        <NumberInput id={`${id}-requests`} label='Requests' min={1} max={100_000} value={limit.requests} onChangeValue={(requests) => onChange({ requests })} />
      </div>
      <div className='cloudConsoleField'>
        <Label size='sm' htmlFor={`${id}-window`}>Per</Label>
        <SelectField<number> id={`${id}-window`} value={limit.window} onChangeValue={(window) => window && onChange({ window })} className='cloudConsoleWide'>
          {windows.map((option) => <SelectOption key={option.value} value={option.value}>{option.label}</SelectOption>)}
        </SelectField>
      </div>
      <div className='cloudConsoleField'>
        <Label size='sm' htmlFor={`${id}-action`}>Then</Label>
        <SelectField<LimitAction> id={`${id}-action`} value={limit.action} onChangeValue={(action) => action && onChange({ action })} className='cloudConsoleWide'>
          {(Object.keys(limitActions) as LimitAction[]).map((action) => <SelectOption key={action} value={action}>{limitActions[action]}</SelectOption>)}
        </SelectField>
      </div>
      <Button type='button' square size='sm' variant='secondary' appearance='transparent' aria-label={`Remove limit for ${limit.path}`} className='cloudConsoleRowEndButton' onClick={onRemove}>
        <Icon size='sm'><Trash2Icon /></Icon>
      </Button>
    </li>
  );
}

export function SecurityTab({ draft, onChange }: ConfigTabProps) {
  const id = useId();
  const [created, setCreated] = useState(0);

  const rotate = () => {
    const now = Date.now();
    onChange({ keys: [{ id: `key-${now.toString(16).slice(-4)}`, createdAt: now, retiresAt: null }, ...draft.keys.map((key) => (key.retiresAt === null ? { ...key, retiresAt: now + 86_400_000 } : key))].slice(0, 4) });
  };

  return (
    <div className='cloudConsoleCdnColumns'>
      <div className='cloudConsoleSettingsForm'>
        <Card size='sm' className='cloudConsoleCard' aria-labelledby={`${id}-tls`}>
          <CardHeader id={`${id}-tls`} title='TLS' description='Certificates and protocol versions for client connections.' />
          <Segmented label='Certificate' value={draft.certificate} options={[{ value: 'managed', label: 'Managed, auto-renewed' }, { value: 'custom', label: 'Custom' }]} onChange={(certificate) => onChange({ certificate })} />
          {draft.certificate === 'custom' && (
            <div className='cloudConsoleField'>
              <Label size='sm' htmlFor={`${id}-cert`}>Certificate bundle</Label>
              <FileField accept='.pem,.crt,.key'>
                <TextField size='sm'>
                  <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
                    <FileFieldInput id={`${id}-cert`} aria-describedby={`${id}-cert-hint`} aria-invalid={draft.certificateFile === null || undefined} onChange={(event) => onChange({ certificateFile: event.currentTarget.files?.[0]?.name ?? null })} />
                    Choose file
                  </FileFieldTrigger>
                  <FileFieldValue placeholder={draft.certificateFile ?? 'No file chosen'} />
                </TextField>
              </FileField>
              <HelperText id={`${id}-cert-hint`} size='sm' invalid={draft.certificateFile === null}>{draft.certificateFile === null ? 'Upload a PEM bundle with the certificate, chain and private key.' : 'The key is stored encrypted and never shown again.'}</HelperText>
            </div>
          )}
          <Segmented label='Minimum TLS version' value={draft.minTls} options={[{ value: '1.0', label: '1.0' }, { value: '1.2', label: '1.2' }, { value: '1.3', label: '1.3' }]} onChange={(minTls) => onChange({ minTls })} />
          <SwitchRow label='HSTS' description='Browsers remember to use HTTPS only' checked={draft.hsts} onChange={(hsts) => onChange({ hsts })} />
          {draft.hsts && (
            <div className='cloudConsoleField'>
              <Label size='sm' htmlFor={`${id}-hsts`}>Max age</Label>
              <SelectField<number> id={`${id}-hsts`} value={draft.hstsMaxAge} onChangeValue={(hstsMaxAge) => hstsMaxAge && onChange({ hstsMaxAge })} className='cloudConsoleWide'>
                {hstsOptions.map((option) => <SelectOption key={option.value} value={option.value}>{option.label}</SelectOption>)}
              </SelectField>
            </div>
          )}
        </Card>
        <Card size='sm' className='cloudConsoleCard' aria-labelledby={`${id}-waf`}>
          <CardHeader id={`${id}-waf`} title='Web application firewall' description='Managed rule sets, updated as new attacks appear.' />
          <ul className='cloudConsoleWafList'>
            {draft.waf.map((set) => (
              <li key={set.id} className='cloudConsoleWafRow'>
                <SwitchRow label={set.label} description={set.description} checked={set.enabled} onChange={(enabled) => onChange({ waf: draft.waf.map((item) => (item.id === set.id ? { ...item, enabled } : item)) })} />
                <SliderField label='Sensitivity' value={set.sensitivity} min={1} max={4} disabled={!set.enabled} format={(value) => sensitivityLabels[value]} onChange={(sensitivity) => onChange({ waf: draft.waf.map((item) => (item.id === set.id ? { ...item, sensitivity } : item)) })} />
              </li>
            ))}
          </ul>
        </Card>
        <Card size='sm' className='cloudConsoleCard' aria-labelledby={`${id}-limits`}>
          <div className='cloudConsoleSpread'>
            <CardHeader id={`${id}-limits`} title='Rate limiting' description='Per client IP, counted at each edge location.' />
            <Button type='button' size='sm' variant='secondary' appearance='ghost' onClick={() => { setCreated(created + 1); onChange({ limits: [...draft.limits, { id: `l-${created + 1}`, path: '/', requests: 100, window: 60, action: 'block' }] }); }}>
              <Icon size='sm'><PlusIcon /></Icon>
              Add
            </Button>
          </div>
          {draft.limits.length === 0 && <Text textStyle='body-sm' className='cloudConsoleMuted'>No limits. Every client can send as many requests as it likes.</Text>}
          <ul className='cloudConsoleLimitList'>
            {draft.limits.map((limit) => (
              <LimitRow
                key={limit.id}
                limit={limit}
                onChange={(patch) => onChange({ limits: draft.limits.map((item) => (item.id === limit.id ? { ...item, ...patch } : item)) })}
                onRemove={() => onChange({ limits: draft.limits.filter((item) => item.id !== limit.id) })}
              />
            ))}
          </ul>
        </Card>
      </div>
      <div className='cloudConsoleSettingsForm'>
        <Card size='sm' className='cloudConsoleCard' aria-labelledby={`${id}-geo`}>
          <CardHeader id={`${id}-geo`} title='Geographic access' description='Based on the client IP address.' />
          <Segmented label='Mode' visibleLabel={false} value={draft.geoMode} options={[{ value: 'deny', label: 'Block listed countries' }, { value: 'allow', label: 'Allow only listed' }]} onChange={(geoMode) => onChange({ geoMode })} />
          <CountryPicker values={draft.countries} onChange={(next) => onChange({ countries: next })} />
          {draft.geoMode === 'allow' && draft.countries.length === 0 && <Text textStyle='caption' className='cloudConsoleDangerText'>With an empty allow list every country is blocked.</Text>}
        </Card>
        <Card size='sm' className='cloudConsoleCard' aria-labelledby={`${id}-ip`}>
          <CardHeader id={`${id}-ip`} title='IP access lists' description='Checked before every other rule.' />
          <IpList label='Always allow' value={draft.ipAllow} hint='Offices, monitoring and partners. One per line.' onChange={(ipAllow) => onChange({ ipAllow })} />
          <IpList label='Always block' value={draft.ipDeny} hint='One address or range per line.' onChange={(ipDeny) => onChange({ ipDeny })} />
        </Card>
        <Card size='sm' className='cloudConsoleCard' aria-labelledby={`${id}-bots`}>
          <CardHeader id={`${id}-bots`} title='Bots and signed URLs' />
          <SwitchRow label='Bot protection' description='Challenge automated clients that are not verified crawlers' checked={draft.bots} onChange={(bots) => onChange({ bots })} />
          <SwitchRow label='Signed URLs' description='Only links with a valid token and expiry are served' checked={draft.signedUrls} onChange={(signedUrls) => onChange({ signedUrls })} />
          {draft.signedUrls && (
            <>
              <ul className='cloudConsoleKeyList'>
                {draft.keys.map((key) => (
                  <li key={key.id}>
                    <span className='cloudConsoleMarker' data-hue={key.retiresAt === null ? 'green' : undefined} aria-hidden='true'><Icon size='2xs'><KeyRoundIcon /></Icon></span>
                    <code className='cloudConsoleMono'>{key.id}</code>
                    <Text textStyle='caption' className='cloudConsoleMuted'>created {mediumDate.format(key.createdAt)}</Text>
                    {key.retiresAt === null ? <Badge variant='success' appearance='ghost'>Active</Badge> : <Badge variant='neutral' appearance='ghost'>Retires {mediumDate.format(key.retiresAt)}</Badge>}
                  </li>
                ))}
              </ul>
              <Button type='button' size='sm' variant='secondary' appearance='ghost' className='cloudConsoleStartButton' onClick={rotate}>
                <Icon size='sm'><KeyRoundIcon /></Icon>
                Rotate signing key
              </Button>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
