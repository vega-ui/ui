import { useId, useState, type ReactNode } from 'react';
import { Button, Card, Collapsible, CollapsibleContent, CollapsibleTrigger, Heading, Icon, Spinner, Text, VisuallyHidden } from '@vega-ui/react';
import { ChevronDownIcon, FilePenLineIcon, FileSearchIcon, GlobeIcon, MailIcon, ShieldAlertIcon, SquareTerminalIcon } from '@vega-ui/icons';
import { formatCount, type ApprovalRequest, type Decision, type Step, type StepKind } from '../data';
import { stepHues } from '../hues';

const stepIcons: Record<StepKind, ReactNode> = {
  search: <GlobeIcon />,
  read: <FileSearchIcon />,
  code: <SquareTerminalIcon />,
  edit: <FilePenLineIcon />,
  email: <MailIcon />,
};

const decisionNotes: Record<Decision, string> = {
  once: 'You allowed this once',
  always: 'You allowed this for every chat',
  auto: 'Allowed automatically',
  denied: 'You denied this',
};

export const formatSeconds = (seconds: number) => {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;

  return `${formatCount.format(Math.floor(seconds / 3600))}h ${Math.floor((seconds % 3600) / 60)}m`;
};

const stepLabel = (step: Step) => {
  if (step.status === 'running') return step.activeLabel;
  if ((step.status === 'waiting' || step.status === 'denied') && step.approval) return step.approval.label;

  return step.label;
};

function StepStatus({ step }: { step: Step }) {
  if (step.status === 'running') return <Spinner size={1} variant='secondary' aria-label='In progress' />;
  if (step.status === 'done') return <Text textStyle='caption' className='aiChatMuted aiChatNumber'>{formatSeconds(step.seconds)}</Text>;
  if (step.status === 'failed') return <Text textStyle='caption' className='aiChatStepTag' data-tone='error'>Failed</Text>;
  if (step.status === 'denied') return <Text textStyle='caption' className='aiChatStepTag' data-tone='error'>Denied</Text>;
  if (step.status === 'waiting') return <Text textStyle='caption' className='aiChatStepTag' data-tone='warning'>Needs approval</Text>;

  return <Text textStyle='caption' className='aiChatMuted'>Stopped</Text>;
}

function StepRow({ step }: { step: Step }) {
  return (
    <li className='aiChatStep' data-status={step.status}>
      <span className='aiChatStepIcon' data-hue={stepHues[step.kind]} aria-hidden='true'>
        <Icon size='xs'>{stepIcons[step.kind]}</Icon>
      </span>
      <span className='aiChatStepText'>
        <Text textStyle='body-sm' className='aiChatBreak' dir='auto'>{stepLabel(step)}</Text>
        {step.detail && <Text textStyle='caption' className='aiChatMuted aiChatTruncate' dir='auto'>{step.detail}</Text>}
        {step.error && step.status === 'failed' && <Text textStyle='caption' className='aiChatStepError aiChatBreak' dir='auto'>{step.error}</Text>}
        {step.decision && step.status !== 'waiting' && <Text textStyle='caption' className='aiChatMuted'>{decisionNotes[step.decision]}</Text>}
      </span>
      <span className='aiChatStepStatus'>
        <StepStatus step={step} />
      </span>
    </li>
  );
}

interface ApprovalCardProps {
  approval: ApprovalRequest
  onDecide: (decision: Decision) => void
}

function ApprovalCard({ approval, onDecide }: ApprovalCardProps) {
  const titleId = useId();

  return (
    <Card size='sm' role='group' aria-labelledby={titleId} className='aiChatApproval'>
      <div className='aiChatApprovalHeader'>
        <span className='aiChatApprovalIcon' aria-hidden='true'><Icon size='sm'><ShieldAlertIcon /></Icon></span>
        <span className='aiChatApprovalTitle'>
          <Heading id={titleId} as='h3' textStyle='label'>{approval.title}</Heading>
          <Text textStyle='body-sm' className='aiChatBreak' dir='auto'>{approval.target}</Text>
        </span>
      </div>
      <Text textStyle='body-sm' className='aiChatMuted aiChatBreak'>{approval.summary}</Text>
      <Text textStyle='caption' className='aiChatMuted'>{approval.consequence}</Text>
      <div className='aiChatApprovalActions'>
        <Button size='sm' variant='secondary' appearance='ghost' onClick={() => onDecide('denied')}>Deny</Button>
        <Button size='sm' variant='secondary' appearance='ghost' onClick={() => onDecide('always')}>Always allow</Button>
        <Button size='sm' onClick={() => onDecide('once')}>Allow once</Button>
      </div>
    </Card>
  );
}

const summary = (steps: Step[]) => {
  const seconds = steps.reduce((total, step) => (step.status === 'done' || step.status === 'failed' ? total + step.seconds : total), 0);
  const tools = steps.length === 1 ? '1 tool' : `${formatCount.format(steps.length)} tools`;

  return `Used ${tools} · ${formatSeconds(seconds)}`;
};

interface AgentStepsProps {
  steps: Step[]
  working: boolean
  onDecide: (decision: Decision) => void
}

export function AgentSteps({ steps, working, onDecide }: AgentStepsProps) {
  const [expanded, setExpanded] = useState(false);
  const last = steps.at(-1);
  const waiting = last?.status === 'waiting' ? last : undefined;
  let title = summary(steps);
  if (working) title = waiting ? 'Waiting for your approval' : `Working · ${last ? stepLabel(last) : 'Planning'}`;

  return (
    <Collapsible open={working || expanded} onChangeOpen={setExpanded}>
      <CollapsibleTrigger asChild>
        <Button size='sm' variant='secondary' appearance='transparent' className='aiChatReasoningTrigger aiChatStepsTrigger'>
          {working && !waiting && <Spinner size={1} variant='secondary' aria-hidden='true' />}
          <span className={working && !waiting ? 'aiChatTruncate aiChatShimmer' : 'aiChatTruncate'}>{title}</span>
          <Icon size='xs' className='aiChatReasoningChevron'><ChevronDownIcon /></Icon>
        </Button>
      </CollapsibleTrigger>
      <VisuallyHidden role='status'>{waiting ? `${waiting.approval?.title ?? ''} ${waiting.approval?.target ?? ''}` : ''}</VisuallyHidden>
      <CollapsibleContent>
        <ol className='aiChatSteps' aria-label='Steps'>
          {steps.map((step) => <StepRow key={step.id} step={step} />)}
        </ol>
        {waiting?.approval && <ApprovalCard approval={waiting.approval} onDecide={onDecide} />}
      </CollapsibleContent>
    </Collapsible>
  );
}
