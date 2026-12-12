import { useState } from 'react';
import { ColorArea, ColorAreaInput, ColorAreaThumb, HelperText, Label, Switch, SwitchIndicator, SwitchInput, Text } from '@vega-ui/react';

export default function DisabledArea() {
  const [followWorkspace, setFollowWorkspace] = useState(true);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 240 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <Switch>
            <SwitchInput
              id='follow-workspace'
              checked={followWorkspace}
              onChange={(event) => setFollowWorkspace(event.currentTarget.checked)}
              aria-describedby='follow-workspace-hint'
            />
            <SwitchIndicator />
          </Switch>
          <Label htmlFor='follow-workspace'>Use the workspace color</Label>
        </div>
        <HelperText id='follow-workspace-hint'>Turn it off to choose a shade of your own.</HelperText>
      </div>
      <div role='group' aria-labelledby='sidebar-shade' style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
        <Text id='sidebar-shade' textStyle='label' style={{ fontWeight: 600 }}>Sidebar shade</Text>
        <ColorArea defaultValue='#6366f1' disabled={followWorkspace} style={{ width: '100%' }}>
          <ColorAreaThumb />
          <ColorAreaInput axis='x' aria-label='Saturation' />
          <ColorAreaInput axis='y' aria-label='Brightness' />
        </ColorArea>
      </div>
    </div>
  );
}
