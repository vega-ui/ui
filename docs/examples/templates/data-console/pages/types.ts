import type { Api, PageId } from '../data';
import type { Notices } from '../parts/notices';
import type { Layout } from '../parts/useLayout';

export type Intent = 'new-report' | 'flagged-orders' | 'income' | null;

export interface PageProps {
  api: Api
  layout: Layout
  notices: Notices
  container: HTMLElement | null
  intent: Intent
  orderId: string | null
  onNavigate(page: PageId, intent?: Intent): void
  onChangeOrder(orderId: string | null): void
}
