import { useId, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  Heading,
  Icon,
  Skeleton,
  Table,
  TableBody,
  TableData,
  TableHead,
  TableHeading,
  TableRow,
  Text,
} from '@vega-ui/react';
import { DownloadIcon, FileChartColumnIcon, FilePlusIcon, RotateCwIcon } from '@vega-ui/icons';
import type { ReportFormat, ReportRequest, ReportRun, ReportStatus, ReportTemplate } from '../data';
import { dateTime, fileSize, mediumDate } from '../format';
import { PageHeader } from '../parts/CardHeader';
import { Pager } from '../parts/Pager';
import { EmptyState, ErrorState } from '../parts/States';
import { useRequest } from '../parts/useRequest';
import { GenerateReportDialog } from './reports/GenerateReportDialog';
import type { PageProps } from './types';

const formatLabels: Record<ReportFormat, string> = { csv: 'CSV', xlsx: 'XLSX', pdf: 'PDF' };

const statusBadges: Record<ReportStatus, { label: string, variant: 'success' | 'warning' | 'error' }> = {
  ready: { label: 'Ready', variant: 'success' },
  scheduled: { label: 'Scheduled', variant: 'warning' },
  failed: { label: 'Failed', variant: 'error' },
};

const skeletonCards = ['profit', 'balance', 'cash', 'sales', 'tax', 'aging'];
const skeletonRuns = ['first', 'second', 'third', 'fourth', 'fifth'];

function TemplateCard({ template, onGenerate }: { template: ReportTemplate, onGenerate(): void }) {
  const titleId = useId();

  return (
    <Card size='sm' appearance='outline' aria-labelledby={titleId} role='article' className='dataConsoleCard dataConsoleReportCard'>
      <span aria-hidden='true' className='dataConsoleReportIcon'>
        <Icon size='sm'><FileChartColumnIcon /></Icon>
      </span>
      <div className='dataConsoleCardTitle'>
        <Heading id={titleId} as='h3' textStyle='label-lg'>{template.name}</Heading>
        <Text textStyle='body-sm' className='dataConsoleMuted'>{template.description}</Text>
      </div>
      <div className='dataConsoleReportFooter'>
        <Text textStyle='caption' className='dataConsoleMuted dataConsoleNumeric'>
          {template.lastRun ? `Last run ${mediumDate.format(new Date(template.lastRun))}` : 'Never run'}
        </Text>
        <Button size='sm' variant='secondary' appearance='ghost' aria-describedby={titleId} onClick={onGenerate}>Generate</Button>
      </div>
    </Card>
  );
}

function TemplateSkeleton() {
  return (
    <Card size='sm' appearance='outline' className='dataConsoleCard dataConsoleReportCard'>
      <Skeleton className='dataConsoleReportIcon' />
      <div className='dataConsoleCardTitle'>
        <Text textStyle='label-lg'><Skeleton>Profit and loss</Skeleton></Text>
        <Text textStyle='body-sm'><Skeleton>Revenue, cost of goods and operating expenses.</Skeleton></Text>
      </div>
      <div className='dataConsoleReportFooter'>
        <Text textStyle='caption'><Skeleton>Last run Dec 12, 2026</Skeleton></Text>
        <Skeleton className='dataConsoleButtonSkeleton' />
      </div>
    </Card>
  );
}

interface HistoryProps {
  runs: ReportRun[] | null
  onDownload(run: ReportRun): void
  onRetry(run: ReportRun): void
}

function History({ runs, onDownload, onRetry }: HistoryProps) {
  return (
    <div className='dataConsoleTableScroll dataConsoleOrdersScroll'>
      <Table className='dataConsoleTable dataConsoleHistory' aria-label='Report history' aria-busy={runs === null || undefined}>
        <TableHead>
          <TableRow>
            <TableHeading scope='col'>Report</TableHeading>
            <TableHeading scope='col' className='dataConsoleHideNarrow'>Period</TableHeading>
            <TableHeading scope='col' className='dataConsoleHideNarrow'>Created</TableHeading>
            <TableHeading scope='col' className='dataConsoleEnd dataConsoleHideNarrow'>Size</TableHeading>
            <TableHeading scope='col'>Status</TableHeading>
            <TableHeading scope='col' className='dataConsoleEnd'><span className='dataConsoleVisuallyHidden'>Actions</span></TableHeading>
          </TableRow>
        </TableHead>
        <TableBody>
          {runs === null && skeletonRuns.map((key) => (
            <TableRow key={key}>
              <TableData><Text textStyle='body-sm'><Skeleton>Profit and loss · PDF</Skeleton></Text></TableData>
              <TableData className='dataConsoleHideNarrow'><Text textStyle='body-sm'><Skeleton>November 2026</Skeleton></Text></TableData>
              <TableData className='dataConsoleHideNarrow'><Text textStyle='body-sm'><Skeleton>Dec 14, 9:00 AM</Skeleton></Text></TableData>
              <TableData className='dataConsoleEnd dataConsoleHideNarrow'><Text textStyle='body-sm'><Skeleton>1.2 MB</Skeleton></Text></TableData>
              <TableData><Text textStyle='body-sm'><Skeleton>Ready</Skeleton></Text></TableData>
              <TableData className='dataConsoleEnd'><Skeleton className='dataConsoleIconSkeleton' /></TableData>
            </TableRow>
          ))}
          {runs !== null && runs.map((run) => {
            const badge = statusBadges[run.status];
            return (
              <TableRow key={run.id}>
                <TableData className='dataConsoleReportName'>
                  <span className='dataConsoleCellStack'>
                    <Text textStyle='body-sm' className='dataConsoleWrap'>{run.name}</Text>
                    <Text textStyle='caption' className='dataConsoleMuted'>{formatLabels[run.format]}</Text>
                  </span>
                </TableData>
                <TableData className='dataConsoleHideNarrow dataConsoleNoWrap'>{run.period}</TableData>
                <TableData className='dataConsoleHideNarrow dataConsoleNoWrap dataConsoleNumeric dataConsoleMuted'>{dateTime.format(new Date(run.createdAt))}</TableData>
                <TableData className='dataConsoleEnd dataConsoleHideNarrow dataConsoleNoWrap dataConsoleNumeric'>
                  {run.status === 'ready' ? fileSize.format(run.size / 1_000_000) : '—'}
                </TableData>
                <TableData><Badge variant={badge.variant}>{badge.label}</Badge></TableData>
                <TableData className='dataConsoleEnd'>
                  {run.status === 'ready' && (
                    <Button square size='sm' variant='secondary' appearance='transparent' aria-label={`Download ${run.name}, ${run.period}`} onClick={() => onDownload(run)}>
                      <Icon size='sm'><DownloadIcon /></Icon>
                    </Button>
                  )}
                  {run.status === 'failed' && (
                    <Button square size='sm' variant='secondary' appearance='transparent' aria-label={`Run ${run.name} again`} onClick={() => onRetry(run)}>
                      <Icon size='sm'><RotateCwIcon /></Icon>
                    </Button>
                  )}
                </TableData>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

export function ReportsPage({ api, layout, notices, container, intent }: PageProps) {
  const historyId = useId();
  const { state, retry, update } = useRequest(api.loadReports, null);
  const [dialogOpen, setDialogOpen] = useState(intent === 'new-report');
  const [dialogCount, setDialogCount] = useState(0);
  const [templateId, setTemplateId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const reports = state.status === 'ready' ? state.data : null;
  const runs = reports === null ? null : reports.history.slice((page - 1) * pageSize, page * pageSize);

  const openDialog = (id: string | null) => {
    setTemplateId(id);
    setDialogCount(dialogCount + 1);
    setDialogOpen(true);
  };

  const download = (run: ReportRun) => {
    notices.add({ title: `Downloading ${run.name}`, description: `${run.period} · ${formatLabels[run.format]}`, tone: 'success' }, { timeout: 3000 });
  };

  const retryRun = (run: ReportRun) => {
    const template = reports === null ? undefined : reports.templates.find((item) => item.name === run.name);
    openDialog(template === undefined ? null : template.id);
  };

  const done = (request: ReportRequest, name: string) => {
    setDialogOpen(false);
    const run: ReportRun = {
      id: `run-${Date.now()}`,
      name,
      period: request.period,
      format: request.format,
      createdAt: new Date().toISOString(),
      size: 240_000 + request.columns.length * 96_000,
      status: 'ready',
    };
    update((current) => ({
      templates: current.templates.map((template) => (template.id === request.templateId ? { ...template, lastRun: run.createdAt } : template)),
      history: [run, ...current.history],
    }));
    setPage(1);
    notices.add({
      title: `${name} is ready`,
      description: request.schedule === null ? `${request.period} · ${formatLabels[request.format]}` : `Repeats monthly from ${dateTime.format(new Date(request.schedule))}`,
      tone: 'success',
      action: { label: 'Download', onAction: () => download(run) },
    }, { timeout: 8000 });
  };

  return (
    <div className='dataConsolePage'>
      <PageHeader title='Reports' description='Financial statements and exports, on demand or on a schedule.'>
        <Button size='sm' disabled={reports === null} onClick={() => openDialog(null)}>
          <Icon size='sm'><FilePlusIcon /></Icon>
          New report
        </Button>
      </PageHeader>

      {state.status === 'error' && <ErrorState title='Reports could not be loaded' message={state.message} onRetry={retry} />}

      {state.status !== 'error' && (
        <>
          <section aria-label='Report templates' className='dataConsoleReports'>
            {reports === null && skeletonCards.map((key) => <TemplateSkeleton key={key} />)}
            {reports !== null && reports.templates.map((template) => (
              <TemplateCard key={template.id} template={template} onGenerate={() => openDialog(template.id)} />
            ))}
          </section>

          <section aria-labelledby={historyId} className='dataConsolePanel dataConsoleOrdersPanel'>
            <div className='dataConsolePanelBar'>
              <Heading id={historyId} as='h2' textStyle='label-lg'>History</Heading>
            </div>
            {reports !== null && reports.history.length === 0 && (
              <EmptyState
                icon={<FileChartColumnIcon />}
                title='No reports yet'
                description='Generated and scheduled reports are kept here for 13 months.'
                action={<Button size='sm' onClick={() => openDialog(null)}>Generate the first report</Button>}
              />
            )}
            {(reports === null || reports.history.length > 0) && <History runs={runs} onDownload={download} onRetry={retryRun} />}
            {reports !== null && reports.history.length > 10 && (
              <Pager
                label='Report history pages'
                page={page}
                pageSize={pageSize}
                total={reports.history.length}
                onChangePage={setPage}
                onChangePageSize={(size) => {
                  setPageSize(size);
                  setPage(1);
                }}
              />
            )}
          </section>
        </>
      )}

      {reports !== null && (
        <GenerateReportDialog
          key={dialogCount}
          templates={reports.templates}
          templateId={templateId}
          open={dialogOpen}
          api={api}
          container={container}
          compact={layout === 'mobile'}
          onChangeOpen={setDialogOpen}
          onDone={done}
        />
      )}
    </div>
  );
}
