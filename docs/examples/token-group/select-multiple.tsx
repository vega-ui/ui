import { useId, useState } from 'react';
import {
  Icon,
  Label,
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
  Token,
  TokenGroup,
  TokenList,
  TokenRemove,
} from '@vega-ui/react';
import { ChevronDownIcon, XIcon } from '@vega-ui/icons';

const regions = ['Europe', 'North America', 'South America', 'Asia', 'Africa', 'Oceania'];

export default function SelectMultiple() {
  const id = useId();
  const [chosen, setChosen] = useState(['Europe', 'Asia']);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 320 }}>
      <Label htmlFor={id}>Shipping regions</Label>
      <Select multiple value={chosen} onChangeValue={setChosen}>
        <SelectCombobox id={id}>
          <SelectValue placeholder='Choose regions'>{chosen.length === 0 ? undefined : `${chosen.length} regions`}</SelectValue>
          <SelectIcon><ChevronDownIcon /></SelectIcon>
        </SelectCombobox>
        <SelectListbox>
          {regions.map((region) => <SelectOption key={region} value={region}>{region}</SelectOption>)}
        </SelectListbox>
      </Select>
      <TokenGroup aria-label='Chosen regions' size='sm'>
        <TokenList>
          {chosen.map((region) => (
            <Token key={region} value={region}>
              {region}
              <TokenRemove aria-label={`Remove ${region}`} onClick={() => setChosen((current) => current.filter((item) => item !== region))}>
                <Icon><XIcon strokeWidth={2.5} /></Icon>
              </TokenRemove>
            </Token>
          ))}
        </TokenList>
      </TokenGroup>
    </div>
  );
}
