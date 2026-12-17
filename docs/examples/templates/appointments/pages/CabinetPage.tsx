import { Fragment, useState, type CSSProperties, type ReactNode } from 'react';
import { Icon, Text } from '@vega-ui/react';
import { CalendarDaysIcon, ClockIcon, PalmtreeIcon } from '@vega-ui/icons';
import type { Appointment } from '../data';
import { useRequest } from '../hooks/useRequest';
import { useApp } from '../parts/app';
import { PersonAvatar } from '../parts/PersonAvatar';
import { SchedulePage } from './SchedulePage';
import { TimeOffPage } from './TimeOffPage';
import { WorkingHoursPage } from './WorkingHoursPage';

type Edits = Record<string, Appointment | null>;

interface CabinetSection {
  id: string
  label: string
  icon: ReactNode
  group: string
}

const sections: CabinetSection[] = [
  { id: 'schedule', label: 'Schedule', icon: <CalendarDaysIcon />, group: '' },
  { id: 'hours', label: 'Working hours', icon: <ClockIcon />, group: 'Availability' },
  { id: 'time-off', label: 'Time off', icon: <PalmtreeIcon />, group: 'Availability' },
];

const groups = [...new Set(sections.map((item) => item.group))];

export const cabinetSections = sections.map((item) => item.id);

interface CabinetPageProps {
  section: string
  onChangeSection: (section: string) => void
}

export function CabinetPage({ section, onChangeSection }: CabinetPageProps) {
  const { api, notices } = useApp();
  const [edits, setEdits] = useState<Edits>({});
  const request = useRequest(api.getAppointments, 'appointments');
  const appointments = (request.data ?? []).flatMap((appointment) => {
    const edit = edits[appointment.id];
    if (edit === null) return [];
    return [edit ?? appointment];
  });
  const rows = cabinetSections.indexOf(section);
  const headings = new Set(sections.slice(0, rows + 1).map((item) => item.group).filter((group) => group !== '')).size;

  const commit = async (appointment: Appointment, next: Appointment | null, title: string, description?: string) => {
    await api.updateAppointment(next ?? appointment);
    setEdits((current) => ({ ...current, [appointment.id]: next }));
    notices.add({
      title,
      description,
      tone: 'success',
      action: { label: 'Undo', onAction: () => setEdits((current) => ({ ...current, [appointment.id]: appointment })) },
    }, { timeout: 6000 });
  };

  return (
    <div className='appointmentsCabinet'>
      <aside className='appointmentsSidebar'>
        <div className='appointmentsSidebarOwner'>
          <PersonAvatar size='sm' name={api.owner.name} src={api.owner.avatar} decorative />
          <div className='appointmentsStack'>
            <Text textStyle='label' className='appointmentsTruncate'>{api.owner.name}</Text>
            {api.owner.title && <Text textStyle='caption' className='appointmentsMuted appointmentsTruncate appointmentsSidebarTitle'>{api.owner.title}</Text>}
          </div>
        </div>
        <nav aria-label='Cabinet' className='appointmentsSidebarNav'>
          <span className='appointmentsSidebarHighlight' aria-hidden='true' style={{ '--rows': rows, '--headings': headings } as CSSProperties} />
          {groups.map((group) => (
            <Fragment key={group}>
              {group && <Text textStyle='caption' className='appointmentsSidebarHeading'>{group}</Text>}
              {sections.filter((item) => item.group === group).map((item) => (
                <a
                  key={item.id}
                  href={`#/cabinet/${item.id}`}
                  className='appointmentsSidebarRow'
                  aria-current={item.id === section ? 'page' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    onChangeSection(item.id);
                  }}
                >
                  <Icon size='md' className='appointmentsSidebarIcon'>{item.icon}</Icon>
                  {item.label}
                </a>
              ))}
            </Fragment>
          ))}
        </nav>
      </aside>
      <div className='appointmentsPanel' hidden={section !== 'schedule'}>
        <SchedulePage request={request} appointments={appointments} onCommit={commit} onOpenHours={() => onChangeSection('hours')} />
      </div>
      <div className='appointmentsPanel' hidden={section !== 'hours'}>
        <WorkingHoursPage />
      </div>
      <div className='appointmentsPanel' hidden={section !== 'time-off'}>
        <TimeOffPage appointments={appointments} ready={request.status === 'ready'} />
      </div>
    </div>
  );
}
