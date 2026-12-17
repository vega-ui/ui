import { useId } from 'react';
import {
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  ContextMenu,
  ContextMenuTrigger,
  Icon,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuItemIndicator,
  Separator,
  Spinner,
  Text,
  Toggle,
  Toolbar,
  VisuallyHidden,
} from '@vega-ui/react';
import type { ReactNode } from 'react';
import { CheckIcon, ChevronDownIcon, CopyIcon, FileCodeIcon, FileTextIcon, RefreshCwIcon, TableIcon, ThumbsDownIcon, ThumbsUpIcon } from '@vega-ui/icons';
import { blocksToText, models, type Artifact, type AssistantMessage as Message, type Decision, type Feedback } from '../data';
import { takeTokens } from '../stream';
import { AgentSteps } from './AgentSteps';
import { artifactHues } from '../hues';
import { Blocks } from './Blocks';
import { ToolbarHint } from './Controls';
import { Sources } from './Sources';

const artifactKinds: Record<Artifact['kind'], { label: string, icon: ReactNode }> = {
  code: { label: 'Code', icon: <FileCodeIcon /> },
  document: { label: 'Document', icon: <FileTextIcon /> },
  table: { label: 'Table', icon: <TableIcon /> },
};

function Reasoning({ seconds, steps }: { seconds: number, steps: string[] }) {
  return (
    <Collapsible>
      <CollapsibleTrigger asChild>
        <Button size='sm' variant='secondary' appearance='transparent' className='aiChatReasoningTrigger'>
          {`Thought for ${seconds} seconds`}
          <Icon size='xs' className='aiChatReasoningChevron'><ChevronDownIcon /></Icon>
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className='aiChatReasoning'>
          {steps.map((step, index) => (
            <Text key={index} asChild textStyle='body-sm'>
              <p>{step}</p>
            </Text>
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

interface ArtifactCardProps {
  artifact: Artifact
  version: number
  open: boolean
  onOpen: () => void
}

function ArtifactCard({ artifact, version, open, onOpen }: ArtifactCardProps) {
  const kind = artifactKinds[artifact.kind].label;

  return (
    <button type='button' className='aiChatArtifactCard' data-open={open || undefined} onClick={onOpen} aria-label={`Open ${artifact.title}, version ${version + 1}`}>
      <span className='aiChatArtifactIcon' data-hue={artifactHues[artifact.kind]} aria-hidden='true'>
        <Icon>{artifactKinds[artifact.kind].icon}</Icon>
      </span>
      <span className='aiChatArtifactCardText'>
        <Text textStyle='label' className='aiChatTruncate'>{artifact.title}</Text>
        <Text textStyle='body-sm' className='aiChatMuted aiChatTruncate'>{`${kind} · ${artifact.versions[version]?.summary ?? ''}`}</Text>
      </span>
      <Text textStyle='caption' className='aiChatQuiet aiChatNumber'>{`v${version + 1}`}</Text>
    </button>
  );
}

interface ResponseMenuProps {
  message: Message
  busy: boolean
  onCopy: (text: string) => void
  onRegenerate: () => void
  onFeedback: (feedback: Feedback) => void
}

function ResponseMenu({ message, busy, onCopy, onRegenerate, onFeedback }: ResponseMenuProps) {
  return (
    <MenuContent aria-label='Response actions'>
      <MenuItem onClick={() => onCopy(blocksToText(message.blocks))}>
        <Icon size='sm' className='aiChatMuted'><CopyIcon /></Icon>
        Copy
      </MenuItem>
      <MenuItem disabled={busy} onClick={onRegenerate}>
        <Icon size='sm' className='aiChatMuted'><RefreshCwIcon /></Icon>
        Regenerate
      </MenuItem>
      <Separator />
      <MenuCheckboxItem checked={message.feedback === 'like'} onChangeChecked={(checked) => onFeedback(checked ? 'like' : null)}>
        <Icon size='sm' className='aiChatMuted'><ThumbsUpIcon /></Icon>
        <span className='aiChatMenuGrow'>Good response</span>
        <MenuItemIndicator><CheckIcon /></MenuItemIndicator>
      </MenuCheckboxItem>
      <MenuCheckboxItem checked={message.feedback === 'dislike'} onChangeChecked={(checked) => onFeedback(checked ? 'dislike' : null)}>
        <Icon size='sm' className='aiChatMuted'><ThumbsDownIcon /></Icon>
        <span className='aiChatMenuGrow'>Bad response</span>
        <MenuItemIndicator><CheckIcon /></MenuItemIndicator>
      </MenuCheckboxItem>
    </MenuContent>
  );
}

interface AssistantMessageProps {
  message: Message
  shown: number | null
  artifact?: Artifact
  artifactOpen: boolean
  showReasoning: boolean
  busy: boolean
  touch: boolean
  onCopy: (text: string) => void
  onRegenerate: () => void
  onFeedback: (feedback: Feedback) => void
  onOpenArtifact: (version: number) => void
  onDecide: (decision: Decision) => void
}

export function AssistantMessage(props: AssistantMessageProps) {
  const { message, shown, artifact, artifactOpen, showReasoning, busy, touch, onCopy, onRegenerate, onFeedback, onOpenArtifact, onDecide } = props;
  const headingId = useId();
  const streaming = message.status === 'streaming';
  const blocks = streaming && shown !== null ? takeTokens(message.blocks, shown) : message.blocks;
  const done = message.status === 'done';
  const modelName = models.find((model) => model.id === message.model)?.name ?? message.model;
  const version = message.artifactVersion ?? 0;

  const working = message.status === 'working';
  const settled = done || message.status === 'stopped';

  const article = (
    <article className='aiChatAssistant' aria-labelledby={headingId} aria-busy={message.status === 'thinking' || working || streaming}>
      <VisuallyHidden asChild>
        <h2 id={headingId}>{`${modelName} said`}</h2>
      </VisuallyHidden>
      {message.status === 'thinking' && (
        <div className='aiChatThinking' role='status'>
          <Spinner size={2} variant='secondary' aria-hidden='true' />
          <Text textStyle='body-sm' className='aiChatShimmer'>{message.model === 'vega-2-reasoning' ? 'Thinking it through…' : 'Thinking…'}</Text>
        </div>
      )}
      {message.reasoning && showReasoning && message.status !== 'thinking' && <Reasoning seconds={message.reasoning.seconds} steps={message.reasoning.steps} />}
      {message.steps && message.steps.length > 0 && <AgentSteps steps={message.steps} working={working} onDecide={onDecide} />}
      {working && message.steps?.length === 0 && (
        <div className='aiChatThinking' role='status'>
          <Spinner size={2} variant='secondary' aria-hidden='true' />
          <Text textStyle='body-sm' className='aiChatShimmer'>Planning the steps…</Text>
        </div>
      )}
      {blocks.length > 0 && <Blocks blocks={blocks} sources={done ? message.sources : []} caret={streaming} onCopy={onCopy} />}
      {message.status === 'stopped' && (
        <Text textStyle='caption' className='aiChatMuted aiChatStopped'>You stopped this response</Text>
      )}
      {done && artifact && <ArtifactCard artifact={artifact} version={Math.min(version, artifact.versions.length - 1)} open={artifactOpen} onOpen={() => onOpenArtifact(version)} />}
      {done && message.sources.length > 0 && <Sources sources={message.sources} />}
      {settled && !touch && (
        <Toolbar aria-label='Response actions' className='aiChatMessageToolbar'>
          <ToolbarHint label='Copy'>
            <Button square size='sm' variant='secondary' appearance='transparent' aria-label='Copy response' onClick={() => onCopy(blocksToText(message.blocks))}>
              <Icon size='sm'><CopyIcon /></Icon>
            </Button>
          </ToolbarHint>
          <ToolbarHint label='Regenerate'>
            <Button square size='sm' variant='secondary' appearance='transparent' aria-label='Regenerate response' disabled={busy} onClick={onRegenerate}>
              <Icon size='sm'><RefreshCwIcon /></Icon>
            </Button>
          </ToolbarHint>
          <ToolbarHint label='Good response'>
            <Toggle square size='sm' aria-label='Good response' pressed={message.feedback === 'like'} onChangePressed={(pressed) => onFeedback(pressed ? 'like' : null)}>
              <Icon size='sm'><ThumbsUpIcon /></Icon>
            </Toggle>
          </ToolbarHint>
          <ToolbarHint label='Bad response'>
            <Toggle square size='sm' aria-label='Bad response' pressed={message.feedback === 'dislike'} onChangePressed={(pressed) => onFeedback(pressed ? 'dislike' : null)}>
              <Icon size='sm'><ThumbsDownIcon /></Icon>
            </Toggle>
          </ToolbarHint>
          <Text textStyle='caption' className='aiChatMuted aiChatModelName'>{modelName}</Text>
        </Toolbar>
      )}
    </article>
  );

  if (!settled || !touch) return article;

  return (
    <ContextMenu size='sm'>
      <ContextMenuTrigger asChild>{article}</ContextMenuTrigger>
      <ResponseMenu message={message} busy={busy} onCopy={onCopy} onRegenerate={onRegenerate} onFeedback={onFeedback} />
    </ContextMenu>
  );
}
