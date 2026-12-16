import { useConsole } from './context';
import { kindLabels, kindOf } from './services';
import { useClusters } from './store';

export function useServiceNames() {
  const { cdn, ai } = useConsole();
  const clusters = useClusters();

  return (id: string) => {
    const kind = kindOf(id);
    if (kind === 'cluster') return clusters.find((cluster) => cluster.id === id)?.name ?? id;
    if (kind === 'distribution') return cdn.nameOf(id) ?? kindLabels[kind];
    return ai.nameOf(id) ?? kindLabels[kind];
  };
}
