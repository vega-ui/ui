import { useId, useState } from 'react';
import { Badge, Button, Card, Fieldset, FieldsetLegend, HelperText, Icon, Label, SelectOption, Text, TextField, TextFieldInput } from '@vega-ui/react';
import { PlusIcon, SearchIcon, Trash2Icon } from '@vega-ui/icons';
import { globToRegExp, isValidPattern, ttlUnits, type CacheRule, type ConfigTabProps, type KeyMode, type TtlUnit } from '../../cdn';
import { plural } from '../../format';
import { CardHeader } from '../../parts/common';
import { ReorderHandle, Segmented, SwitchRow, TokenInput, moveItem, useDragReorder } from '../../parts/controls';
import { CheckboxField, NumberInput, SelectField } from '../../parts/fields';

const bypassOptions = ['Authorization header present', 'Cookie session present', 'Method is not GET or HEAD'];

const keyLabels: Record<KeyMode, string> = { none: 'Ignore', all: 'All', allow: 'Allow-list' };

const ttlText = (rule: CacheRule) => {
  if (rule.respectOrigin) return 'Origin headers';
  if (rule.ttl === 0) return 'No cache';
  const unit = ttlUnits.find((item) => item.id === rule.unit) ?? ttlUnits[0];
  return `${rule.ttl} ${rule.ttl === 1 ? unit.label.slice(0, -1) : unit.label}`;
};

const matchRule = (rules: CacheRule[], path: string) => rules.findIndex((rule) => {
  if (!isValidPattern(rule.pattern)) return false;
  return globToRegExp(rule.pattern).test(path);
});

const cacheKey = (rule: CacheRule, host: string, url: URL) => {
  const parts = [`${host}${url.pathname}`];
  if (rule.query === 'all' && url.search !== '') parts[0] += url.search;
  if (rule.query === 'allow') {
    const kept = [...url.searchParams].filter(([key]) => rule.queryKeys.includes(key));
    if (kept.length > 0) parts[0] += `?${new URLSearchParams(kept).toString()}`;
  }
  for (const header of rule.headers) parts.push(`header:${header.toLowerCase()}`);
  for (const cookie of rule.cookies) parts.push(`cookie:${cookie}`);
  return parts.join(' | ');
};

function UrlTester({ rules, host }: { rules: CacheRule[], host: string }) {
  const id = useId();
  const [text, setText] = useState(`https://${host}/static/app.js?v=42`);
  let url: URL | null = null;
  try {
    url = new URL(text, `https://${host}`);
  } catch {
    url = null;
  }
  const index = url === null ? -1 : matchRule(rules, url.pathname);
  const rule = index === -1 ? null : rules[index];

  return (
    <Card size='sm' className='cloudConsoleCard cloudConsoleTester' aria-labelledby={`${id}-title`}>
      <CardHeader id={`${id}-title`} title='Test a URL' description='See which rule applies and the cache key it produces.' />
      <TextField size='sm'>
        <Icon size='sm' className='cloudConsoleFieldIcon'><SearchIcon /></Icon>
        <TextFieldInput aria-label='URL to test' value={text} spellCheck={false} aria-invalid={url === null || undefined} onChange={(event) => setText(event.target.value)} />
      </TextField>
      <dl className='cloudConsoleFacts cloudConsoleTesterResult' aria-live='polite'>
        <div>
          <dt>Rule</dt>
          <dd>{url === null ? 'Not a valid URL' : rule === null ? 'No rule matches · not cached' : <><Badge variant='neutral' appearance='ghost'>#{index + 1}</Badge> <code className='cloudConsoleMono cloudConsoleBreak'>{rule.pattern}</code></>}</dd>
        </div>
        <div>
          <dt>Cache time</dt>
          <dd>{rule === null ? '—' : ttlText(rule)}</dd>
        </div>
        <div className='cloudConsoleFactsWide'>
          <dt>Cache key</dt>
          <dd><code className='cloudConsoleMono cloudConsoleBreak'>{rule === null || url === null ? '—' : cacheKey(rule, host, url)}</code></dd>
        </div>
      </dl>
    </Card>
  );
}

interface RuleEditorProps {
  rule: CacheRule
  position: number
  onChange(patch: Partial<CacheRule>): void
  onRemove(): void
}

function RuleEditor({ rule, position, onChange, onRemove }: RuleEditorProps) {
  const id = useId();
  const invalid = !isValidPattern(rule.pattern);

  return (
    <Card size='sm' className='cloudConsoleCard' aria-labelledby={`${id}-title`}>
      <div className='cloudConsoleSpread'>
        <Text id={`${id}-title`} textStyle='label'>Rule #{position}</Text>
        <Button type='button' size='sm' variant='secondary' appearance='transparent' onClick={onRemove}>
          <Icon size='sm'><Trash2Icon /></Icon>
          Remove
        </Button>
      </div>
      <div className='cloudConsoleField'>
        <Label size='sm' htmlFor={`${id}-pattern`}>Path pattern</Label>
        <TextField size='sm'>
          <TextFieldInput id={`${id}-pattern`} value={rule.pattern} spellCheck={false} className='cloudConsoleMono' aria-invalid={invalid || undefined} aria-describedby={`${id}-pattern-hint`} onChange={(event) => onChange({ pattern: event.target.value })} />
        </TextField>
        <HelperText id={`${id}-pattern-hint`} size='sm' invalid={invalid}>{invalid ? 'Use a path like /static/* or an extension like *.jpg.' : '* matches any characters. The first matching rule wins.'}</HelperText>
      </div>
      <SwitchRow label='Respect origin headers' description='Use Cache-Control from the origin when it sends one' checked={rule.respectOrigin} onChange={(respectOrigin) => onChange({ respectOrigin })} />
      <Fieldset disabled={rule.respectOrigin} className='cloudConsoleFieldGrid'>
        <FieldsetLegend className='cloudConsoleVisuallyHidden'>Cache time</FieldsetLegend>
        <div className='cloudConsoleField'>
          <Label size='sm' htmlFor={`${id}-ttl`}>Cache time</Label>
          <NumberInput id={`${id}-ttl`} label='Cache time' min={0} max={999} value={rule.ttl} onChangeValue={(ttl) => onChange({ ttl: Number.isNaN(ttl) ? 0 : ttl })} />
        </div>
        <div className='cloudConsoleField'>
          <Label size='sm' htmlFor={`${id}-unit`}>Unit</Label>
          <SelectField<TtlUnit> id={`${id}-unit`} value={rule.unit} onChangeValue={(unit) => unit && onChange({ unit })} className='cloudConsoleWide'>
            {ttlUnits.map((unit) => <SelectOption key={unit.id} value={unit.id}>{unit.label}</SelectOption>)}
          </SelectField>
        </div>
      </Fieldset>
      <div className='cloudConsoleField'>
        <Label size='sm' htmlFor={`${id}-swr`}>Serve stale while revalidating, seconds</Label>
        <NumberInput id={`${id}-swr`} label='Stale while revalidate' min={0} max={86_400} step={30} value={rule.staleWhileRevalidate} onChangeValue={(value) => onChange({ staleWhileRevalidate: Number.isNaN(value) ? 0 : value })} />
      </div>
      <Segmented<KeyMode> label='Query strings in the cache key' value={rule.query} options={(Object.keys(keyLabels) as KeyMode[]).map((value) => ({ value, label: keyLabels[value] }))} onChange={(query) => onChange({ query })} />
      {rule.query === 'allow' && <TokenInput label='Allowed query parameters' values={rule.queryKeys} placeholder='lang' hint='Only these parameters vary the cached object.' onChange={(queryKeys) => onChange({ queryKeys })} />}
      <TokenInput label='Headers in the cache key' values={rule.headers} placeholder='Accept-Language' hint='Each distinct value is cached separately.' validate={(value) => (/^[A-Za-z0-9-]+$/.test(value) ? '' : 'Header names use letters, digits and dashes.')} onChange={(headers) => onChange({ headers })} />
      <TokenInput label='Cookies in the cache key' values={rule.cookies} placeholder='currency' hint='Keep this short; every cookie splits the cache.' onChange={(cookies) => onChange({ cookies })} />
      <Fieldset className='cloudConsoleFieldset'>
        <FieldsetLegend className='cloudConsoleLegendText'>Bypass the cache when</FieldsetLegend>
        <div className='cloudConsoleCheckStack'>
          {bypassOptions.map((option) => (
            <CheckboxField key={option} checked={rule.bypass.includes(option)} onChange={(event) => onChange({ bypass: event.currentTarget.checked ? [...rule.bypass, option] : rule.bypass.filter((item) => item !== option) })}>
              {option}
            </CheckboxField>
          ))}
        </div>
      </Fieldset>
    </Card>
  );
}

export function CachingTab({ distribution, draft, onChange }: ConfigTabProps) {
  const id = useId();
  const [selectedId, setSelectedId] = useState(draft.cache[0]?.id ?? '');
  const [created, setCreated] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const selectedIndex = draft.cache.findIndex((rule) => rule.id === selectedId);
  const selected = selectedIndex === -1 ? null : draft.cache[selectedIndex];

  const move = (from: number, to: number) => {
    onChange({ cache: moveItem(draft.cache, from, to) });
    setAnnouncement(`${draft.cache[from].pattern} moved to position ${to + 1} of ${draft.cache.length}`);
  };

  const dragProps = useDragReorder(move);

  const update = (patch: Partial<CacheRule>) => {
    onChange({ cache: draft.cache.map((rule) => (rule.id === selectedId ? { ...rule, ...patch } : rule)) });
  };

  const add = () => {
    const ruleId = `r-new-${created + 1}`;
    setCreated(created + 1);
    onChange({ cache: [{ id: ruleId, pattern: '/new/*', ttl: 1, unit: 'h', respectOrigin: false, query: 'none', queryKeys: [], headers: [], cookies: [], staleWhileRevalidate: 60, bypass: [] }, ...draft.cache] });
    setSelectedId(ruleId);
  };

  const remove = () => {
    const rest = draft.cache.filter((rule) => rule.id !== selectedId);
    onChange({ cache: rest });
    setSelectedId(rest[Math.max(0, selectedIndex - 1)]?.id ?? '');
  };

  return (
    <div className='cloudConsoleCaching'>
      <UrlTester rules={draft.cache} host={distribution.name} />
      <div className='cloudConsoleCdnColumns'>
        <Card size='sm' className='cloudConsoleCard cloudConsoleRuleListCard' aria-labelledby={`${id}-rules`}>
          <div className='cloudConsoleSpread'>
            <CardHeader id={`${id}-rules`} title='Rules' description={`${plural(draft.cache.length, 'rule')} · evaluated top to bottom`} />
            <Button type='button' size='sm' variant='secondary' appearance='ghost' onClick={add}>
              <Icon size='sm'><PlusIcon /></Icon>
              Add
            </Button>
          </div>
          <ol className='cloudConsoleReorderList cloudConsoleRuleList'>
            {draft.cache.map((rule, index) => (
              <li key={rule.id} className='cloudConsoleReorderRow' data-selected={rule.id === selectedId || undefined} data-invalid={!isValidPattern(rule.pattern) || undefined} {...dragProps(index)}>
                <ReorderHandle label={`Move rule ${rule.pattern}`} index={index} total={draft.cache.length} onMove={move} />
                <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric'>{index + 1}</Text>
                <button type='button' className='cloudConsoleRuleButton' aria-pressed={rule.id === selectedId} onClick={() => setSelectedId(rule.id)}>
                  <code className='cloudConsoleMono cloudConsoleTruncate'>{rule.pattern || 'Empty pattern'}</code>
                  <Text textStyle='caption' className='cloudConsoleMuted cloudConsoleTruncate'>{ttlText(rule)} · query {keyLabels[rule.query].toLowerCase()}{rule.bypass.length > 0 ? ` · ${plural(rule.bypass.length, 'bypass', 'bypasses')}` : ''}</Text>
                </button>
              </li>
            ))}
          </ol>
          <Text textStyle='caption' role='status' className='cloudConsoleVisuallyHidden'>{announcement}</Text>
        </Card>
        {selected && <RuleEditor key={selected.id} rule={selected} position={selectedIndex + 1} onChange={update} onRemove={remove} />}
        {selected === null && <Text textStyle='body-sm' className='cloudConsoleMuted cloudConsoleCardEmpty'>Add a rule to cache paths differently from the default.</Text>}
      </div>
    </div>
  );
}
