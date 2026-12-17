import { SelectOption, Text } from '@vega-ui/react';
import { regions } from '../data';
import type { Scope } from '../lib/context';
import { useScope } from '../lib/scope';
import { SelectField } from './fields';

const labelOf = (scope: Scope) => (scope === 'all' ? 'All regions' : scope);

export function ScopeSelect({ wide }: { wide?: boolean }) {
  const { scope, setScope } = useScope();

  return (
    <SelectField<Scope>
      label='Region scope'
      value={scope}
      onChangeValue={(next) => {
        if (next !== null) setScope(next);
      }}
      display={labelOf(scope)}
      className={wide ? 'cloudConsoleWide' : 'cloudConsoleScope'}
    >
      <SelectOption value='all' label='All regions'>All regions</SelectOption>
      {regions.map((region) => (
        <SelectOption key={region.id} value={region.id} label={region.id} className='cloudConsoleOptionSplit'>
          <span>{region.id}</span>
          <Text textStyle='caption' className='cloudConsoleOptionHint'>{region.label}</Text>
        </SelectOption>
      ))}
    </SelectField>
  );
}
