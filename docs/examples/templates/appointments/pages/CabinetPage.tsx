import { useState } from 'react';
import { Tabs, TabsList, TabsPanel, TabsTab, Text } from '@vega-ui/react';
import type { Appointment } from '../data';
import { useRequest } from '../hooks/useRequest';
import { useApp } from '../parts/app';
import { PersonAvatar } from '../parts/PersonAvatar';
import { SchedulePage } from './SchedulePage';
import { TimeOffPage } from './TimeOffPage';
import { WorkingHoursPage } from './WorkingHoursPage';

type Edits = Record<string, Appointment | null>;

export const cabinetTabs = ['schedule', 'hours', 'time-off'];

interface CabinetPageProps {
  tab: string
  onChangeTab: (tab: string) => void
}

export function CabinetPage({ tab, onChangeTab }: CabinetPageProps) {
  const { api, notices } = useApp();
  const [edits, setEdits] = useState<Edits>({});
  const request = useRequest(api.getAppointments, 'appointments');
  const appointments = (request.data ?? []).flatMap((appointment) => {
    const edit = edits[appointment.id];
    if (edit === null) return [];
    return [edit ?? appointment];
  });

  const commit = async (appointment: Appointment, next: Appointment | null, success: string) => {
    await api.updateAppointment(next ?? appointment);
    setEdits((current) => ({ ...current, [appointment.id]: next }));
    notices.add({ title: success, tone: 'success' }, { timeout: 4000 });
  };

  return (
    <Tabs value={tab} onChangeValue={onChangeTab} size='sm' className='appointmentsCabinet'>
      <div className='appointmentsCabinetBar'>
        <TabsList aria-label='Cabinet' className='appointmentsCabinetTabs'>
          <TabsTab value='schedule'>Schedule</TabsTab>
          <TabsTab value='hours'>Working hours</TabsTab>
          <TabsTab value='time-off'>Time off</TabsTab>
        </TabsList>
        <div className='appointmentsCabinetOwner'>
          <PersonAvatar size='xs' name={api.owner.name} src={api.owner.avatar} decorative />
          <Text textStyle='label' className='appointmentsTruncate'>{api.owner.name}</Text>
        </div>
      </div>
      <TabsPanel value='schedule' className='appointmentsPanel'>
        <SchedulePage request={request} appointments={appointments} onCommit={commit} onOpenHours={() => onChangeTab('hours')} />
      </TabsPanel>
      <TabsPanel value='hours' className='appointmentsPanel'>
        <WorkingHoursPage />
      </TabsPanel>
      <TabsPanel value='time-off' className='appointmentsPanel'>
        <TimeOffPage appointments={appointments} ready={request.status === 'ready'} />
      </TabsPanel>
    </Tabs>
  );
}
