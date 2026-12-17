import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Button,
  Fieldset,
  FieldsetLegend,
  Heading,
  HelperText,
  Icon,
  Label,
  MonthPicker,
  MonthPickerCell,
  MonthPickerLayout,
  Progress,
  ProgressTrack,
  Radio,
  SelectOption,
  Switch,
  SwitchIndicator,
  SwitchInput,
  Text,
  YearPicker,
  YearPickerCell,
  YearPickerLayout,
} from '@vega-ui/react';
import { ChevronLeftIcon, ChevronRightIcon, CircleAlertIcon } from '@vega-ui/icons';
import { fromIsoDate, startOfToday, toIsoDate, type Api, type ReportFormat, type ReportRequest, type ReportTemplate } from '../../data';
import { CloseButton } from '../../parts/CloseButton';
import { ResponsiveDialog, ResponsiveDialogClose, ResponsiveDialogContent } from '../../parts/ResponsiveDialog';
import { CheckboxField, DateTimeInput, MonthInput, SelectField } from '../../parts/fields';
import { Segmented } from '../../parts/Segmented';

type PeriodKind = 'monthly' | 'annual' | 'rolling';

const periodKinds: { value: PeriodKind, label: string, hint: string }[] = [
  { value: 'monthly', label: 'Monthly', hint: 'One calendar month' },
  { value: 'annual', label: 'Annual', hint: 'A full year' },
  { value: 'rolling', label: 'Month to date', hint: 'From a month until today' },
];

const columnOptions = ['Account', 'Date', 'Description', 'Debit', 'Credit', 'Balance', 'Currency', 'Tax code'];

const formatOptions: { value: ReportFormat, label: string }[] = [
  { value: 'csv', label: 'CSV' },
  { value: 'xlsx', label: 'XLSX' },
  { value: 'pdf', label: 'PDF' },
];

const monthName = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
const monthShort = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' });

const firstOfMonth = (time: number, monthsBack = 0) => {
  const date = new Date(time);
  return toIsoDate(new Date(date.getFullYear(), date.getMonth() - monthsBack, 1).getTime());
};

export const describePeriod = (kind: PeriodKind, value: string) => {
  if (kind === 'annual') return `Year ${value.slice(0, 4)}`;
  if (kind === 'rolling') return `${monthShort.format(fromIsoDate(value))} – today`;
  return monthName.format(fromIsoDate(value));
};

interface Draft {
  templateId: string
  kind: PeriodKind
  month: string
  year: string
  from: string
  columns: string[]
  format: ReportFormat
  repeat: boolean
  firstRun: string
}

const createDraft = (templateId: string): Draft => {
  const today = startOfToday();
  const nextMonth = new Date(today);
  nextMonth.setMonth(nextMonth.getMonth() + 1, 1);
  nextMonth.setHours(8, 0, 0, 0);

  return {
    templateId,
    kind: 'monthly',
    month: firstOfMonth(today, 1),
    year: `${new Date(today).getFullYear() - 1}-01-01`,
    from: firstOfMonth(today, 2),
    columns: ['Account', 'Date', 'Description', 'Debit', 'Credit'],
    format: 'xlsx',
    repeat: false,
    firstRun: `${toIsoDate(nextMonth.getTime())}T08:00`,
  };
};

interface GenerateReportDialogProps {
  templates: ReportTemplate[]
  templateId: string | null
  open: boolean
  api: Api
  container: HTMLElement | null
  compact: boolean
  onChangeOpen(open: boolean): void
  onDone(request: ReportRequest, name: string): void
}

export function GenerateReportDialog({ templates, templateId, open, api, container, compact, onChangeOpen, onDone }: GenerateReportDialogProps) {
  const titleId = useId();
  const reportId = useId();
  const columnsHintId = useId();
  const firstRunId = useId();
  const progressLabelId = useId();
  const [draft, setDraft] = useState<Draft>(() => createDraft(templateId ?? templates[0].id));
  const [focusedMonth, setFocusedMonth] = useState(draft.month);
  const [submitted, setSubmitted] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [failure, setFailure] = useState('');
  const attempts = useRef(0);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const today = toIsoDate(startOfToday());
  const thisYear = new Date(startOfToday()).getFullYear();
  const template = templates.find((item) => item.id === draft.templateId) ?? templates[0];
  const generating = progress !== null;

  useEffect(() => () => clearInterval(timer.current), []);

  const change = (next: Partial<Draft>) => setDraft({ ...draft, ...next });

  const toggleColumn = (column: string, checked: boolean) => {
    if (checked) {
      change({ columns: columnOptions.filter((item) => item === column || draft.columns.includes(item)) });
      return;
    }
    change({ columns: draft.columns.filter((item) => item !== column) });
  };

  let periodValue = draft.month;
  if (draft.kind === 'annual') periodValue = draft.year;
  if (draft.kind === 'rolling') periodValue = draft.from;

  const periodMissing = periodValue === '';
  const columnsMissing = draft.columns.length === 0;
  const runMissing = draft.repeat && draft.firstRun === '';

  const finish = () => {
    clearInterval(timer.current);
    setProgress(null);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (periodMissing || columnsMissing || runMissing) return;

    const request: ReportRequest = {
      templateId: draft.templateId,
      period: describePeriod(draft.kind, periodValue),
      columns: draft.columns,
      format: draft.format,
      schedule: draft.repeat ? draft.firstRun : null,
    };
    const attempt = attempts.current;
    attempts.current += 1;

    setFailure('');
    setProgress(4);
    timer.current = setInterval(() => {
      setProgress((value) => (value === null ? null : Math.min(92, value + 7)));
    }, 120);

    api.generateReport(request, attempt).then(
      () => {
        clearInterval(timer.current);
        setProgress(100);
        timer.current = setTimeout(() => {
          setProgress(null);
          onDone(request, template.name);
        }, 280);
      },
      (error: Error) => {
        finish();
        setFailure(error.message);
      },
    );
  };

  return (
    <ResponsiveDialog compact={compact} open={open} onChangeOpen={(next) => !generating && onChangeOpen(next)}>
      <ResponsiveDialogContent container={container} aria-labelledby={titleId} className='dataConsoleDialog dataConsoleReportDialog'>
        <div className='dataConsoleDialogHeader'>
          <div className='dataConsoleCardTitle'>
            <Heading id={titleId} as='h2' textStyle='title-sm'>Generate report</Heading>
            <Text textStyle='body-sm' className='dataConsoleMuted'>{template.description}</Text>
          </div>
          <ResponsiveDialogClose asChild>
            <CloseButton label='Close' disabled={generating} />
          </ResponsiveDialogClose>
        </div>
        <form onSubmit={submit} noValidate className='dataConsoleDialogForm'>
          {failure !== '' && (
            <Alert variant='error' role='alert'>
              <AlertIcon><CircleAlertIcon /></AlertIcon>
              <AlertContent>
                <Text>Report not generated</Text>
                <Text textStyle='body-sm'>{failure}</Text>
              </AlertContent>
            </Alert>
          )}
          <fieldset disabled={generating} className='dataConsoleReportFields'>
            <div className='dataConsoleField'>
              <Label htmlFor={reportId} size='sm'>Report</Label>
              <SelectField<string> id={reportId} value={draft.templateId} onChangeValue={(value) => change({ templateId: value ?? draft.templateId })}>
                {templates.map((item) => <SelectOption key={item.id} value={item.id}>{item.name}</SelectOption>)}
              </SelectField>
            </div>

            <Fieldset className='dataConsoleFieldset'>
              <FieldsetLegend className='dataConsoleLegendText'>Period</FieldsetLegend>
              <div role='radiogroup' aria-label='Period type' className='dataConsoleRadios'>
                {periodKinds.map((kind) => (
                  <label key={kind.value} className='dataConsoleRadio'>
                    <Radio size='sm' name='period-kind' value={kind.value} checked={draft.kind === kind.value} onChange={() => change({ kind: kind.value })} />
                    <span className='dataConsoleCellStack'>
                      <Text textStyle='body-sm'>{kind.label}</Text>
                      <Text textStyle='caption' className='dataConsoleMuted'>{kind.hint}</Text>
                    </span>
                  </label>
                ))}
              </div>
              <div className='dataConsolePeriodPicker'>
                {draft.kind === 'monthly' && (
                  <>
                    <div className='dataConsolePickerHeader'>
                      <Button square size='sm' variant='secondary' appearance='transparent' aria-label='Previous year' onClick={() => setFocusedMonth(`${Number(focusedMonth.slice(0, 4)) - 1}${focusedMonth.slice(4)}`)}>
                        <Icon><ChevronLeftIcon className='dataConsoleDirectional' /></Icon>
                      </Button>
                      <Text textStyle='label' aria-live='polite' className='dataConsoleNumeric'>{focusedMonth.slice(0, 4)}</Text>
                      <Button square size='sm' variant='secondary' appearance='transparent' aria-label='Next year' onClick={() => setFocusedMonth(`${Number(focusedMonth.slice(0, 4)) + 1}${focusedMonth.slice(4)}`)}>
                        <Icon><ChevronRightIcon className='dataConsoleDirectional' /></Icon>
                      </Button>
                    </div>
                    <MonthPicker
                      aria-label={`Report month, ${focusedMonth.slice(0, 4)}`}
                      locale='en-US'
                      max={today}
                      focusedDate={focusedMonth}
                      onChangeFocusedDate={setFocusedMonth}
                      value={draft.month}
                      onChangeValue={(month) => change({ month })}
                    >
                      <MonthPickerLayout cols={6} format='short'>
                        <MonthPickerCell />
                      </MonthPickerLayout>
                    </MonthPicker>
                  </>
                )}
                {draft.kind === 'annual' && (
                  <YearPicker aria-label='Report year' locale='en-US' max={today} value={draft.year} onChangeValue={(year) => change({ year })}>
                    <YearPickerLayout rows={1} cols={6} start={`${thisYear - 5}-01-01`}>
                      <YearPickerCell />
                    </YearPickerLayout>
                  </YearPicker>
                )}
                {draft.kind === 'rolling' && (
                  <div className='dataConsoleField'>
                    <MonthInput label='First month' aria-label='First month' max={today} value={draft.from} onChangeValue={(from) => change({ from })} />
                  </div>
                )}
              </div>
              <HelperText size='sm' invalid={submitted && periodMissing}>
                {submitted && periodMissing ? 'Choose the period of the report.' : describePeriod(draft.kind, periodValue === '' ? today : periodValue)}
              </HelperText>
            </Fieldset>

            <Fieldset className='dataConsoleFieldset' aria-describedby={columnsHintId}>
              <FieldsetLegend className='dataConsoleLegendText'>Columns</FieldsetLegend>
              <div className='dataConsoleColumns'>
                {columnOptions.map((column) => (
                  <CheckboxField key={column} checked={draft.columns.includes(column)} onChange={(event) => toggleColumn(column, event.currentTarget.checked)}>
                    {column}
                  </CheckboxField>
                ))}
              </div>
              <HelperText id={columnsHintId} size='sm' invalid={submitted && columnsMissing}>
                {submitted && columnsMissing ? 'Pick at least one column.' : `${draft.columns.length} of ${columnOptions.length} columns`}
              </HelperText>
            </Fieldset>

            <div className='dataConsoleField'>
              <Text textStyle='label' id={`${reportId}-format`}>Format</Text>
              <Segmented
                name='report-format'
                aria-labelledby={`${reportId}-format`}
                value={draft.format}
                onChangeValue={(format) => change({ format })}
                options={formatOptions}
              />
            </div>

            <div className='dataConsoleField'>
              <div className='dataConsoleSwitchRow'>
                <Label htmlFor={`${reportId}-repeat`} size='sm'>Repeat every month</Label>
                <Switch size='sm'>
                  <SwitchInput id={`${reportId}-repeat`} checked={draft.repeat} onChange={(event) => change({ repeat: event.currentTarget.checked })} />
                  <SwitchIndicator />
                </Switch>
              </div>
              <Label htmlFor={firstRunId} size='sm' className='dataConsoleMuted'>First run</Label>
              <DateTimeInput
                id={firstRunId}
                label='First run'
                min={`${today}T00:00`}
                value={draft.firstRun}
                disabled={!draft.repeat}
                onChangeValue={(firstRun) => change({ firstRun })}
              />
              <HelperText size='sm' invalid={submitted && runMissing}>
                {submitted && runMissing ? 'Choose when the first export runs.' : 'The file is emailed to the finance team.'}
              </HelperText>
            </div>
          </fieldset>

          {generating && (
            <div className='dataConsoleField' role='status'>
              <div className='dataConsoleTargetRow'>
                <Text id={progressLabelId} textStyle='body-sm'>Generating {template.name.toLowerCase()}…</Text>
                <Text textStyle='body-sm' className='dataConsoleMuted dataConsoleNumeric'>{progress}%</Text>
              </div>
              <Progress aria-labelledby={progressLabelId} value={progress} size='sm'>
                <ProgressTrack />
              </Progress>
            </div>
          )}

          <div className='dataConsoleActions'>
            <ResponsiveDialogClose asChild>
              <Button size='sm' variant='secondary' appearance='ghost' disabled={generating}>Cancel</Button>
            </ResponsiveDialogClose>
            <Button size='sm' type='submit' disabled={generating}>
              {failure === '' ? 'Generate' : 'Try again'}
            </Button>
          </div>
        </form>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
