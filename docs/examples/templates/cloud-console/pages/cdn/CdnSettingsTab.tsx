import { useId, useState, type FormEvent } from 'react';
import { Badge, Button, Card, Fieldset, FieldsetLegend, Heading, HelperText, Icon, Label, Radio, SelectOption, Text, TextField, TextFieldInput } from '@vega-ui/react';
import { CopyIcon, PlusIcon, Trash2Icon } from '@vega-ui/icons';
import { priceClasses, type ConfigTabProps, type Domain, type DomainState } from '../../cdn';
import { useConsole } from '../../lib/context';
import { plural } from '../../format';
import { CardHeader, CloseButton } from '../../parts/common';
import { SwitchRow } from '../../parts/controls';
import { SelectField } from '../../parts/fields';
import { ResponsiveDialog } from '../../parts/ResponsiveDialog';
import { domainProblem } from './CreateDistribution';

const stateBadges: Record<DomainState, { label: string, variant: 'success' | 'warning' | 'error' }> = {
  verified: { label: 'Verified', variant: 'success' },
  pending: { label: 'Waiting for DNS', variant: 'warning' },
  failed: { label: 'Verification failed', variant: 'error' },
};

const errorStatuses = [400, 403, 404, 405, 429, 500, 502, 503, 504];

const VISIBLE_DOMAINS = 12;

function DomainRow({ domain, target, onRemove }: { domain: Domain, target: string, onRemove(): void }) {
  const { notify } = useConsole();
  const record = `${domain.name}. CNAME ${target}.`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(record);
      notify({ tone: 'success', title: 'DNS record copied', description: record });
    } catch {
      notify({ tone: 'error', title: 'Could not copy', description: record });
    }
  };

  return (
    <li className='cloudConsoleDomainRow' data-state={domain.state}>
      <div className='cloudConsoleSpread'>
        <Text textStyle='label-sm' className='cloudConsoleBreak cloudConsoleShrink'>{domain.name}</Text>
        <div className='cloudConsoleRow'>
          <Badge variant={stateBadges[domain.state].variant} appearance='ghost'>{stateBadges[domain.state].label}</Badge>
          <Button type='button' square size='sm' variant='secondary' appearance='transparent' aria-label={`Remove ${domain.name}`} onClick={onRemove}>
            <Icon size='sm'><Trash2Icon /></Icon>
          </Button>
        </div>
      </div>
      {domain.state !== 'verified' && (
        <div className='cloudConsoleRecord'>
          <Text textStyle='caption' className='cloudConsoleMuted'>{domain.state === 'failed' ? 'The record was not found at your DNS provider. Add it and check again:' : 'Add this record at your DNS provider:'}</Text>
          <div className='cloudConsoleRecordValue'>
            <code className='cloudConsoleMono cloudConsoleBreak'>{record}</code>
            <Button type='button' size='sm' variant='secondary' appearance='ghost' onClick={copy}>
              <Icon size='sm'><CopyIcon /></Icon>
              Copy
            </Button>
          </div>
        </div>
      )}
    </li>
  );
}

interface CdnSettingsTabProps extends ConfigTabProps {
  onToggle(): void
  onDeleted(): void
}

export function CdnSettingsTab({ distribution, draft, onChange, onToggle, onDeleted }: CdnSettingsTabProps) {
  const { cdn, notify } = useConsole();
  const id = useId();
  const [domain, setDomain] = useState('');
  const [domainError, setDomainError] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [typed, setTyped] = useState('');
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');
  const target = `${distribution.id}.edge.example`;
  const visibleDomains = showAll ? draft.domains : draft.domains.slice(0, VISIBLE_DOMAINS);
  const rootInvalid = draft.rootObject.includes('/') || draft.rootObject.trim() === '';

  const addDomain = () => {
    const value = domain.trim().toLowerCase();
    const problem = draft.domains.some((item) => item.name === value) ? `${value} is already attached.` : domainProblem(value);
    if (problem !== '') {
      setDomainError(problem);
      return;
    }
    onChange({ domains: [...draft.domains, { name: value, state: 'pending' }] });
    setDomain('');
  };

  const remove = async (event: FormEvent) => {
    event.preventDefault();
    if (typed !== distribution.name) return;
    setPending(true);
    setFailure('');
    try {
      await cdn.remove(distribution.id);
      notify({ tone: 'success', title: `${distribution.name} deleted`, description: 'Edge locations stop serving it within a few minutes.' });
      onDeleted();
    } catch (error) {
      setPending(false);
      setFailure(error instanceof Error ? error.message : 'The distribution was not deleted.');
    }
  };

  return (
    <div className='cloudConsoleCdnColumns'>
      <div className='cloudConsoleSettingsForm'>
        <Card size='sm' className='cloudConsoleCard' aria-labelledby={`${id}-domains`}>
          <CardHeader id={`${id}-domains`} title='Custom domains' description={`${plural(draft.domains.length, 'domain')} · point each one at ${target}`} />
          <ul className='cloudConsoleDomainList'>
            {visibleDomains.map((item) => (
              <DomainRow key={item.name} domain={item} target={target} onRemove={() => onChange({ domains: draft.domains.filter((entry) => entry.name !== item.name) })} />
            ))}
          </ul>
          {draft.domains.length > VISIBLE_DOMAINS && (
            <Button type='button' size='sm' variant='secondary' appearance='transparent' className='cloudConsoleStartButton' onClick={() => setShowAll(!showAll)}>
              {showAll ? 'Show fewer' : `Show all ${draft.domains.length}`}
            </Button>
          )}
          <div className='cloudConsoleField'>
            <Label size='sm' htmlFor={`${id}-domain`}>Add domain</Label>
            <div className='cloudConsoleInline'>
              <TextField size='sm' className='cloudConsoleGrow'>
                <TextFieldInput id={`${id}-domain`} value={domain} placeholder='static.example' spellCheck={false} aria-invalid={domainError !== '' || undefined} aria-describedby={`${id}-domain-hint`} onChange={(event) => { setDomain(event.target.value); setDomainError(''); }} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); addDomain(); } }} />
              </TextField>
              <Button type='button' size='sm' variant='secondary' appearance='ghost' disabled={domain.trim() === ''} onClick={addDomain}>
                <Icon size='sm'><PlusIcon /></Icon>
                Add
              </Button>
            </div>
            <HelperText id={`${id}-domain-hint`} size='sm' invalid={domainError !== ''}>{domainError || 'A managed certificate is issued once DNS is verified.'}</HelperText>
          </div>
        </Card>
        <Card size='sm' className='cloudConsoleCard' aria-labelledby={`${id}-errors`}>
          <div className='cloudConsoleSpread'>
            <CardHeader id={`${id}-errors`} title='Custom error pages' description='Served from your origin instead of the default page.' />
            <Button type='button' size='sm' variant='secondary' appearance='ghost' disabled={draft.errorPages.length >= errorStatuses.length} onClick={() => onChange({ errorPages: [...draft.errorPages, { id: `p-${Date.now().toString(36)}`, status: errorStatuses.find((status) => !draft.errorPages.some((page) => page.status === status)) ?? 500, path: '/errors/500.html' }] })}>
              <Icon size='sm'><PlusIcon /></Icon>
              Add
            </Button>
          </div>
          <ul className='cloudConsoleErrorPages'>
            {draft.errorPages.map((page) => (
              <li key={page.id} className='cloudConsoleErrorPage'>
                <SelectField<number> label={`Status for ${page.path}`} value={page.status} onChangeValue={(status) => status && onChange({ errorPages: draft.errorPages.map((item) => (item.id === page.id ? { ...item, status } : item)) })}>
                  {errorStatuses.map((status) => <SelectOption key={status} value={status} disabled={status !== page.status && draft.errorPages.some((item) => item.status === status)}>{status}</SelectOption>)}
                </SelectField>
                <TextField size='sm' className='cloudConsoleGrow'>
                  <TextFieldInput aria-label={`Page for ${page.status}`} value={page.path} className='cloudConsoleMono' spellCheck={false} aria-invalid={!page.path.startsWith('/') || undefined} onChange={(event) => onChange({ errorPages: draft.errorPages.map((item) => (item.id === page.id ? { ...item, path: event.target.value } : item)) })} />
                </TextField>
                <Button type='button' square size='sm' variant='secondary' appearance='transparent' aria-label={`Remove ${page.status} page`} onClick={() => onChange({ errorPages: draft.errorPages.filter((item) => item.id !== page.id) })}>
                  <Icon size='sm'><Trash2Icon /></Icon>
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <div className='cloudConsoleSettingsForm'>
        <Card size='sm' className='cloudConsoleCard' aria-labelledby={`${id}-defaults`}>
          <CardHeader id={`${id}-defaults`} title='Defaults' />
          <div className='cloudConsoleField'>
            <Label size='sm' htmlFor={`${id}-root`}>Default root object</Label>
            <TextField size='sm'>
              <TextFieldInput id={`${id}-root`} value={draft.rootObject} className='cloudConsoleMono' spellCheck={false} aria-invalid={rootInvalid || undefined} aria-describedby={`${id}-root-hint`} onChange={(event) => onChange({ rootObject: event.target.value })} />
            </TextField>
            <HelperText id={`${id}-root-hint`} size='sm' invalid={rootInvalid}>{rootInvalid ? 'A file name without slashes, like index.html.' : `Returned for https://${distribution.name}/`}</HelperText>
          </div>
          <Fieldset className='cloudConsoleFieldset'>
            <FieldsetLegend className='cloudConsoleLegendText'>Price class</FieldsetLegend>
            <div className='cloudConsoleChoiceList'>
              {priceClasses.map((item) => (
                <label key={item.id} className='cloudConsoleChoice' data-checked={draft.priceClass === item.id || undefined}>
                  <Radio size='sm' name={`${id}-price`} value={item.id} checked={draft.priceClass === item.id} onChange={() => onChange({ priceClass: item.id })} />
                  <span className='cloudConsoleStack cloudConsoleShrink'>
                    <Text textStyle='label-sm'>{item.label}</Text>
                    <Text textStyle='caption' className='cloudConsoleMuted'>{item.description}</Text>
                  </span>
                  <Text textStyle='caption' className='cloudConsoleNumeric cloudConsoleMuted cloudConsoleNoWrap'>{item.pops} locations</Text>
                </label>
              ))}
            </div>
          </Fieldset>
        </Card>
        <Card size='sm' className='cloudConsoleCard' aria-labelledby={`${id}-danger`}>
          <CardHeader id={`${id}-danger`} title='Danger zone' />
          <SwitchRow label='Serve traffic' description={distribution.enabled ? 'Turning this off returns 503 from every edge location.' : 'Disabled. Edge locations return 503.'} checked={distribution.enabled} onChange={onToggle} />
          <div className='cloudConsoleSpread'>
            <span className='cloudConsoleStack cloudConsoleShrink'>
              <Text textStyle='label-sm'>Delete distribution</Text>
              <Text textStyle='caption' className='cloudConsoleMuted'>Domains stop resolving to the edge. This cannot be undone.</Text>
            </span>
            <Button size='sm' variant='secondary' appearance='transparent' className='cloudConsoleDangerText' onClick={() => { setTyped(''); setFailure(''); setDeleting(true); }}>Delete…</Button>
          </div>
        </Card>
      </div>
      <ResponsiveDialog open={deleting} onChangeOpen={setDeleting} role='alertdialog' aria-labelledby={`${id}-delete-title`}>
        <form noValidate onSubmit={remove}>
          <div className='cloudConsoleDialogHeader'>
            <Heading id={`${id}-delete-title`} as='h2' textStyle='title' className='cloudConsoleBreak'>Delete {distribution.name}?</Heading>
            <CloseButton type='button' onClick={() => setDeleting(false)} />
          </div>
          <div className='cloudConsoleDialogBody'>
            <div className='cloudConsoleField'>
              <Label size='sm' htmlFor={`${id}-confirm`}>Type <strong className='cloudConsoleBreak'>{distribution.name}</strong> to confirm</Label>
              <TextField size='sm'>
                <TextFieldInput id={`${id}-confirm`} value={typed} autoComplete='off' spellCheck={false} onChange={(event) => setTyped(event.target.value)} />
              </TextField>
            </div>
            {failure && <Text textStyle='body-sm' role='alert' className='cloudConsoleDangerText'>{failure}</Text>}
          </div>
          <div className='cloudConsoleDialogFooter'>
            <Button type='button' size='sm' variant='secondary' appearance='ghost' onClick={() => setDeleting(false)}>Cancel</Button>
            <Button type='submit' size='sm' className='cloudConsoleDanger' disabled={pending || typed !== distribution.name}>{pending ? 'Deleting…' : 'Delete'}</Button>
          </div>
        </form>
      </ResponsiveDialog>
    </div>
  );
}
