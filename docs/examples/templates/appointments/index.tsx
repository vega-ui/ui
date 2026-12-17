import { useEffect, useId, useState } from 'react';
import {
  Icon,
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  SegmentedControlItemInput,
  Text,
  createToastQueue,
} from '@vega-ui/react';
import { AsteriskIcon } from '@vega-ui/icons';
import { createApi, type Scenario } from './data';
import { useHashRoute } from './hooks/useHashRoute';
import { AppContext } from './parts/app';
import { Notices, type Notice } from './parts/Notices';
import { BookPage } from './pages/BookPage';
import { CabinetPage, cabinetSections } from './pages/CabinetPage';
import './appointments.css';

type Side = 'book' | 'cabinet';

const COMPACT_WIDTH = 480;

function useCompact(element: HTMLElement | null) {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    if (element === null) return;

    const observer = new ResizeObserver(([entry]) => {
      setCompact(entry.contentRect.width <= COMPACT_WIDTH);
    });
    observer.observe(element);

    return () => observer.disconnect();
  }, [element]);

  return compact;
}

function App({ scenario }: { scenario: Scenario }) {
  const [api] = useState(() => createApi(scenario));
  const [notices] = useState(() => createToastQueue<Notice>());
  const [side, setSide] = useState<Side>('book');
  const [section, setSection] = useState('schedule');
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const compact = useCompact(root);
  const id = useId();

  useHashRoute(side === 'book' ? 'book' : `cabinet/${section}`, (path) => {
    const [pathSide, pathSection = 'schedule'] = path.split('/');
    if (pathSide !== 'cabinet') {
      setSide('book');
      return 'book';
    }

    const nextSection = cabinetSections.includes(pathSection) ? pathSection : 'schedule';
    setSide('cabinet');
    setSection(nextSection);
    return `cabinet/${nextSection}`;
  });

  return (
    <AppContext.Provider value={{ api, compact, notices, root }}>
      <div ref={setRoot} className='appointments'>
        <header className='appointmentsHeader'>
          <div className='appointmentsBrand'>
            <span className='appointmentsLogo' aria-hidden='true'><Icon size='sm'><AsteriskIcon strokeWidth={2.5} /></Icon></span>
            <Text textStyle='label-lg' className='appointmentsBrandName'>Slate Studio</Text>
          </div>
          <SegmentedControl<Side> name={`${id}-side`} size='sm' value={side} onChangeValue={setSide} aria-label='Workspace' className='appointmentsSide'>
            <SegmentedControlItem value='book'>
              <SegmentedControlItemInput />
              Book
            </SegmentedControlItem>
            <SegmentedControlItem value='cabinet'>
              <SegmentedControlItemInput />
              Cabinet
            </SegmentedControlItem>
            <SegmentedControlIndicator />
          </SegmentedControl>
        </header>
        <div className='appointmentsSideView' hidden={side !== 'book'}>
          <BookPage />
        </div>
        <div className='appointmentsSideView' hidden={side !== 'cabinet'}>
          <CabinetPage section={section} onChangeSection={setSection} />
        </div>
        <Notices queue={notices} container={root} />
      </div>
    </AppContext.Provider>
  );
}

export default function AppointmentsTemplate({ scenario = 'default' }: { scenario?: Scenario }) {
  return <App key={scenario} scenario={scenario} />;
}
