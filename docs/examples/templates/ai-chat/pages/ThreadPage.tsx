import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Alert, AlertContent, AlertIcon, Button, Icon, Text } from '@vega-ui/react';
import { ArrowDownIcon, CircleAlertIcon, MessageCircleDashedIcon } from '@vega-ui/icons';
import type { Decision, Feedback } from '../data';
import { AssistantMessage } from '../parts/AssistantMessage';
import { ThreadSkeleton } from '../parts/Skeletons';
import { UserMessage } from '../parts/UserMessage';
import type { Status, ThreadState } from '../useChat';

interface ThreadPageProps {
  status: Status
  thread?: ThreadState
  streamingId: string | null
  shown: number
  busy: boolean
  showReasoning: boolean
  openArtifactId: string | null
  temporary: boolean
  touch: boolean
  composer: ReactNode
  onRetry: () => void
  onCopy: (text: string) => void
  onRegenerate: (id: string) => void
  onFeedback: (id: string, feedback: Feedback) => void
  onEdit: (id: string, text: string) => void
  onRetrySend: (id: string) => void
  onOpenArtifact: (id: string, version: number) => void
  onShowBranch: (id: string, index: number) => void
  onDecide: (id: string, decision: Decision) => void
}

export function ThreadPage(props: ThreadPageProps) {
  const { status, thread, streamingId, shown, busy, showReasoning, openArtifactId, temporary, touch, composer, onRetry, onCopy, onRegenerate, onFeedback, onEdit, onRetrySend, onOpenArtifact, onShowBranch, onDecide } = props;
  const scroller = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const previousLast = useRef<string | undefined>(undefined);
  const [atBottom, setAtBottom] = useState(true);
  const messages = thread?.messages ?? [];
  const last = messages.at(-1);
  const lastId = last?.id;
  let progress = '';
  if (last?.role === 'assistant') progress = `${last.status}:${last.steps?.length ?? 0}:${last.steps?.at(-1)?.status ?? ''}`;

  useLayoutEffect(() => {
    const element = scroller.current;
    if (!element) return;

    if (previousLast.current !== lastId) {
      previousLast.current = lastId;
      stick.current = true;
      const lastUser = [...element.querySelectorAll('.aiChatUser')].at(-1);
      if (lastUser && streamingId === null) {
        const offset = lastUser.getBoundingClientRect().top - element.getBoundingClientRect().top;
        element.scrollTop += offset - parseFloat(getComputedStyle(lastUser).scrollMarginBlockStart);
        return;
      }
    }
    if (stick.current) element.scrollTop = element.scrollHeight;
  }, [lastId, shown, status, streamingId, progress]);

  useEffect(() => {
    const element = scroller.current;
    const panel = dock.current;
    if (!element || !panel) return;

    const observer = new ResizeObserver(() => {
      if (stick.current) element.scrollTop = element.scrollHeight;
    });
    observer.observe(panel);

    return () => observer.disconnect();
  }, []);

  const handleScroll = () => {
    const element = scroller.current;
    if (!element) return;

    const distance = element.scrollHeight - element.scrollTop - element.clientHeight;
    stick.current = distance < 48;
    setAtBottom(distance < 48);
  };

  const jumpToEnd = () => {
    const element = scroller.current;
    if (!element) return;

    stick.current = true;
    element.scrollTo({ top: element.scrollHeight, behavior: 'smooth' });
  };

  let content: ReactNode;
  if (status === 'loading') {
    content = <ThreadSkeleton />;
  } else if (status === 'error') {
    content = (
      <div className='aiChatThread aiChatThreadError'>
        <Alert variant='error' textStyle='label'>
          <AlertIcon><CircleAlertIcon /></AlertIcon>
          <AlertContent>
            <Text>Couldn’t load this conversation</Text>
            <Text textStyle='body-sm'>The messages are still there. Try loading them again.</Text>
            <Button size='sm' variant='secondary' appearance='ghost' className='aiChatHistoryRetry' onClick={onRetry}>Retry</Button>
          </AlertContent>
        </Alert>
      </div>
    );
  } else {
    content = (
      <div className='aiChatThread'>
        {temporary && (
          <div className='aiChatTemporaryNote' role='note'>
            <Icon size='sm'><MessageCircleDashedIcon /></Icon>
            <Text textStyle='body-sm'>Temporary chat. It won’t appear in your history, and Vega won’t remember it.</Text>
          </div>
        )}
        {messages.map((message, index) => {
          if (message.role === 'user') {
            const next = messages[index + 1];
            return (
              <UserMessage
                key={message.id}
                message={message}
                busy={busy}
                sent={next?.role === 'assistant' && next.status === 'thinking'}
                touch={touch}
                onCopy={onCopy}
                onEdit={(text) => onEdit(message.id, text)}
                onRetry={() => onRetrySend(message.id)}
                onShowBranch={(index) => onShowBranch(message.id, index)}
              />
            );
          }

          const artifact = thread?.artifacts.find((item) => item.id === message.artifactId);
          return (
            <AssistantMessage
              key={message.id}
              message={message}
              shown={message.id === streamingId ? shown : null}
              artifact={artifact}
              artifactOpen={artifact !== undefined && artifact.id === openArtifactId}
              showReasoning={showReasoning}
              busy={busy}
              touch={touch}
              onCopy={onCopy}
              onRegenerate={() => onRegenerate(message.id)}
              onDecide={(decision) => onDecide(message.id, decision)}
              onFeedback={(feedback) => onFeedback(message.id, feedback)}
              onOpenArtifact={(version) => onOpenArtifact(message.artifactId ?? '', version)}
            />
          );
        })}
      </div>
    );
  }

  return (
    <div ref={scroller} className='aiChatScroll' onScroll={handleScroll}>
      {content}
      <div ref={dock} className='aiChatDock'>
        {!atBottom && (
          <Button square size='sm' variant='secondary' appearance='ghost' className='aiChatJump' aria-label='Scroll to latest message' onClick={jumpToEnd}>
            <Icon size='sm'><ArrowDownIcon /></Icon>
          </Button>
        )}
        {composer}
      </div>
    </div>
  );
}
