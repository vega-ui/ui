import { useId, useState } from 'react';
import { Button, Card, HelperText, Icon, Label, SelectOption, Text, TextField, TextFieldInput } from '@vega-ui/react';
import { ArrowRightIcon, PlusIcon, Trash2Icon } from '@vega-ui/icons';
import { edgeActions, edgeRuleProblem, type ConfigTabProps, type EdgeAction, type EdgeRule } from '../../cdn';
import { plural } from '../../format';
import { CardHeader } from '../../parts/common';
import { SwitchRow, TokenInput } from '../../parts/controls';
import { CheckboxField, NumberInput, SelectField } from '../../parts/fields';
import { domainProblem } from './CreateDistribution';

const methods = ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'];

const isHeaderAction = (action: EdgeAction) => action === 'request-header' || action === 'response-header' || action === 'remove-header';

const actionLabel = (action: EdgeAction) => edgeActions.find((item) => item.id === action)?.label ?? action;

function RuleRow({ rule, index, onChange, onRemove }: { rule: EdgeRule, index: number, onChange(patch: Partial<EdgeRule>): void, onRemove(): void }) {
  const id = useId();
  const problem = edgeRuleProblem(rule);
  const header = isHeaderAction(rule.action);

  return (
    <li className='cloudConsoleEdgeRule' data-invalid={problem !== '' || undefined} aria-labelledby={`${id}-title`}>
      <Text id={`${id}-title`} textStyle='caption' className='cloudConsoleMuted cloudConsoleNumeric cloudConsoleEdgeIndex'>#{index + 1}</Text>
      <div className='cloudConsoleEdgeFields'>
        <div className='cloudConsoleField'>
          <Label size='sm' htmlFor={`${id}-when`}>When path matches</Label>
          <TextField size='sm'>
            <TextFieldInput id={`${id}-when`} value={rule.condition} className='cloudConsoleMono' spellCheck={false} aria-describedby={`${id}-hint`} onChange={(event) => onChange({ condition: event.target.value })} />
          </TextField>
        </div>
        <Icon size='sm' className='cloudConsoleEdgeArrow'><ArrowRightIcon className='cloudConsoleDirectional' /></Icon>
        <div className='cloudConsoleField'>
          <Label size='sm' htmlFor={`${id}-action`}>Then</Label>
          <SelectField<EdgeAction> id={`${id}-action`} value={rule.action} display={actionLabel(rule.action)} onChangeValue={(action) => action && onChange({ action })} className='cloudConsoleWide'>
            {edgeActions.map((action) => <SelectOption key={action.id} value={action.id}>{action.label}</SelectOption>)}
          </SelectField>
        </div>
        {header && (
          <div className='cloudConsoleField'>
            <Label size='sm' htmlFor={`${id}-name`}>Header</Label>
            <TextField size='sm'>
              <TextFieldInput id={`${id}-name`} value={rule.name} placeholder='Cache-Control' spellCheck={false} aria-describedby={`${id}-hint`} onChange={(event) => onChange({ name: event.target.value })} />
            </TextField>
          </div>
        )}
        {rule.action !== 'remove-header' && (
          <div className='cloudConsoleField'>
            <Label size='sm' htmlFor={`${id}-value`}>{header ? 'Value' : 'Target'}</Label>
            <TextField size='sm'>
              <TextFieldInput id={`${id}-value`} value={rule.value} placeholder={header ? 'public, max-age=600' : '/articles/$1'} className={header ? undefined : 'cloudConsoleMono'} spellCheck={false} aria-describedby={`${id}-hint`} onChange={(event) => onChange({ value: event.target.value })} />
            </TextField>
          </div>
        )}
      </div>
      <Button type='button' square size='sm' variant='secondary' appearance='transparent' aria-label={`Remove rule ${index + 1}`} className='cloudConsoleRowEndButton' onClick={onRemove}>
        <Icon size='sm'><Trash2Icon /></Icon>
      </Button>
      <HelperText id={`${id}-hint`} size='sm' invalid={problem !== ''} className='cloudConsoleEdgeHint'>{problem || (rule.condition.startsWith('^') ? 'Regular expression. Use $1 in the target for captured groups.' : 'Glob pattern. Start with ^ to use a regular expression.')}</HelperText>
    </li>
  );
}

export function EdgeRulesTab({ draft, onChange }: ConfigTabProps) {
  const id = useId();
  const [created, setCreated] = useState(0);
  const invalid = draft.edge.filter((rule) => edgeRuleProblem(rule) !== '').length;

  const update = (ruleId: string, patch: Partial<EdgeRule>) => onChange({ edge: draft.edge.map((rule) => (rule.id === ruleId ? { ...rule, ...patch } : rule)) });

  const add = () => {
    setCreated(created + 1);
    onChange({ edge: [...draft.edge, { id: `e-new-${created + 1}`, condition: '/*', action: 'response-header', name: '', value: '' }] });
  };

  return (
    <div className='cloudConsoleSettingsForm'>
      <Card size='sm' className='cloudConsoleCard' aria-labelledby={`${id}-rules`}>
        <div className='cloudConsoleSpread'>
          <CardHeader id={`${id}-rules`} title='Edge rules' description={`${plural(draft.edge.length, 'rule')}${invalid > 0 ? ` · ${invalid} need attention` : ''} · headers, redirects and rewrites run in order`} />
          <Button type='button' size='sm' variant='secondary' appearance='ghost' onClick={add}>
            <Icon size='sm'><PlusIcon /></Icon>
            Add rule
          </Button>
        </div>
        {draft.edge.length === 0 && <Text textStyle='body-sm' className='cloudConsoleMuted'>Requests and responses pass through unchanged.</Text>}
        <ol className='cloudConsoleEdgeList'>
          {draft.edge.map((rule, index) => (
            <RuleRow key={rule.id} rule={rule} index={index} onChange={(patch) => update(rule.id, patch)} onRemove={() => onChange({ edge: draft.edge.filter((item) => item.id !== rule.id) })} />
          ))}
        </ol>
      </Card>
      <Card size='sm' className='cloudConsoleCard' aria-labelledby={`${id}-cors`}>
        <CardHeader id={`${id}-cors`} title='CORS' description='Answer preflight requests at the edge.' />
        <SwitchRow label='Enable CORS' checked={draft.cors.enabled} onChange={(enabled) => onChange({ cors: { ...draft.cors, enabled } })} />
        {draft.cors.enabled && (
          <>
            <TokenInput
              label='Allowed origins'
              values={draft.cors.origins}
              placeholder='https://app.example'
              hint='Use * to allow any origin.'
              validate={(value) => (value === '*' || (value.startsWith('https://') && domainProblem(value.slice(8)) === '') ? '' : 'Use https:// followed by a domain, or *.')}
              onChange={(origins) => onChange({ cors: { ...draft.cors, origins } })}
            />
            <fieldset className='cloudConsoleFieldset'>
              <legend className='cloudConsoleLegendText'>Allowed methods</legend>
              <div className='cloudConsoleCheckRow'>
                {methods.map((method) => (
                  <CheckboxField key={method} checked={draft.cors.methods.includes(method)} onChange={(event) => onChange({ cors: { ...draft.cors, methods: event.currentTarget.checked ? [...draft.cors.methods, method] : draft.cors.methods.filter((item) => item !== method) } })}>
                    {method}
                  </CheckboxField>
                ))}
              </div>
            </fieldset>
            <div className='cloudConsoleField cloudConsoleNarrowField'>
              <Label size='sm' htmlFor={`${id}-age`}>Preflight cache, seconds</Label>
              <NumberInput id={`${id}-age`} label='Preflight cache' min={0} max={86_400} step={60} value={draft.cors.maxAge} onChangeValue={(maxAge) => onChange({ cors: { ...draft.cors, maxAge: Number.isNaN(maxAge) ? 0 : maxAge } })} />
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
