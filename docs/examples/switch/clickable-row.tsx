import { Switch, SwitchIndicator, SwitchInput, Text } from '@vega-ui/react';

const settings = [
  { id: 'row-wifi', title: 'Wi-Fi', description: 'Join known networks automatically.', checked: true },
  { id: 'row-bluetooth', title: 'Bluetooth', description: 'Keep accessories connected.', checked: true },
  { id: 'row-hotspot', title: 'Personal hotspot', description: 'Share the connection with nearby devices.', checked: false },
];

export default function ClickableRow() {
  return (
    <div style={{ width: '100%', maxWidth: 420, border: '1px solid var(--separator-opaque)', borderRadius: 'var(--radius-4)', background: 'var(--surface-primary)' }}>
      {settings.map((setting, index) => (
        <label
          key={setting.id}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-8)', padding: 'var(--spacing-6)', borderBlockStart: index === 0 ? undefined : '1px solid var(--separator-opaque)', cursor: 'pointer' }}
        >
          <span style={{ display: 'grid', gap: 'var(--spacing-1)' }}>
            <Text id={`${setting.id}-title`} style={{ fontWeight: 500 }}>{setting.title}</Text>
            <Text id={`${setting.id}-description`} textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
              {setting.description}
            </Text>
          </span>
          <Switch asChild style={{ flexShrink: 0 }}>
            <span>
              <SwitchInput defaultChecked={setting.checked} aria-labelledby={`${setting.id}-title`} aria-describedby={`${setting.id}-description`} />
              <SwitchIndicator />
            </span>
          </Switch>
        </label>
      ))}
    </div>
  );
}
