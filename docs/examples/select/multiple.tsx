import {
  Label,
  Select,
  SelectCombobox,
  SelectHiddenSelect,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
} from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';
import { useId, useState } from 'react';

const channels = [
  { value: 'email', label: 'Email' },
  { value: 'push', label: 'Push notifications' },
  { value: 'sms', label: 'Text messages' },
  { value: 'slack', label: 'Slack' },
  { value: 'webhook', label: 'Webhook' },
];

const summaryOf = (selected: string[]) => {
  if (selected.length > 2) return `${selected.length} channels`;

  return channels.filter((channel) => selected.includes(channel.value)).map((channel) => channel.label).join(', ');
};

export default function Multiple() {
  const id = useId();
  const [selected, setSelected] = useState(['push', 'slack']);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)', width: '100%', maxWidth: 280 }}>
      <Label htmlFor={id}>Send release notes by</Label>
      <Select multiple value={selected} onChangeValue={setSelected}>
        <SelectHiddenSelect name='channels' />
        <SelectCombobox id={id}>
          <SelectValue placeholder='Choose channels'>{summaryOf(selected)}</SelectValue>
          <SelectIcon><ChevronDownIcon /></SelectIcon>
        </SelectCombobox>
        <SelectListbox>
          {channels.map((channel) => (
            <SelectOption key={channel.value} value={channel.value}>
              {channel.label}
            </SelectOption>
          ))}
        </SelectListbox>
      </Select>
    </div>
  );
}
