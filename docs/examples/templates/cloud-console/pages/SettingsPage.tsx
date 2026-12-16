import { Heading, Tabs, TabsList, TabsPanel, TabsTab, Text } from '@vega-ui/react';
import { AccessSettings } from './AccessPage';
import { AlertSettings } from './AlertsPage';

const tabs = [
  { id: 'team', label: 'Team' },
  { id: 'keys', label: 'API keys' },
  { id: 'alerts', label: 'Alert rules' },
  { id: 'silences', label: 'Silences' },
] as const;

type SettingsTab = typeof tabs[number]['id'];

interface SettingsPageProps {
  tab?: string
  intent?: string
  onChangeTab(tab: string): void
}

export function SettingsPage({ tab: routeTab, intent, onChangeTab }: SettingsPageProps) {
  const tab: SettingsTab = tabs.find((item) => item.id === routeTab)?.id ?? 'team';

  return (
    <div className='cloudConsolePage'>
      <div className='cloudConsolePageHeader'>
        <div className='cloudConsoleStack cloudConsoleShrink'>
          <Heading as='h1' textStyle='title' className='cloudConsoleLargeTitle'>Settings</Heading>
          <Text textStyle='body-sm' className='cloudConsoleMuted'>Who has access, API keys and when to wake someone up</Text>
        </div>
      </div>
      <Tabs size='sm' value={tab} onChangeValue={(next) => onChangeTab(String(next))} className='cloudConsolePageTabs'>
        <div className='cloudConsoleTabsScroll'>
          <TabsList aria-label='Settings sections'>
            {tabs.map((item) => <TabsTab key={item.id} value={item.id}>{item.label}</TabsTab>)}
          </TabsList>
        </div>
        {tabs.map((item) => (
          <TabsPanel key={item.id} value={item.id} className='cloudConsoleTabPanel'>
            <div className='cloudConsoleTabBody'>
              {tab === 'team' && item.id === 'team' && <AccessSettings section='team' intent={intent} />}
              {tab === 'keys' && item.id === 'keys' && <AccessSettings section='keys' intent={intent} />}
              {tab === 'alerts' && item.id === 'alerts' && <AlertSettings section='rules' intent={intent} />}
              {tab === 'silences' && item.id === 'silences' && <AlertSettings section='silences' />}
            </div>
          </TabsPanel>
        ))}
      </Tabs>
    </div>
  );
}
