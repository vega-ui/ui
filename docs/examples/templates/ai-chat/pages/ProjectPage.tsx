import { useId } from 'react';
import { Alert, AlertContent, AlertIcon, Button, Heading, Icon, Skeleton, Text } from '@vega-ui/react';
import { ChevronRightIcon, CircleAlertIcon, FolderIcon, MessageSquareIcon, SquarePenIcon } from '@vega-ui/icons';
import { formatCount, formatTime, type Api, type Conversation, type Project } from '../data';
import type { Hue } from '../hues';
import { KnowledgeFiles } from './project/KnowledgeFiles';
import { ProjectInstructions } from './project/ProjectInstructions';
import { useProject } from './project/useProject';

const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });

const updatedLabel = (date: Date) => {
  const today = new Date();
  if (date.toDateString() === today.toDateString()) return formatTime.format(date);

  return shortDate.format(date);
};

const plural = (count: number, noun: string) => `${formatCount.format(count)} ${count === 1 ? noun : `${noun}s`}`;

function ProjectChats({ chats, onOpen, onNewChat }: { chats: Conversation[], onOpen: (id: string) => void, onNewChat: () => void }) {
  const id = useId();

  return (
    <section className='aiChatProjectChats' aria-labelledby={`${id}-title`}>
      <Heading id={`${id}-title`} as='h2' textStyle='label' className='aiChatProjectSectionTitle'>Chats</Heading>
      {chats.length === 0 ? (
        <div className='aiChatProjectEmpty'>
          <span className='aiChatEmptyIcon' aria-hidden='true'><Icon><MessageSquareIcon /></Icon></span>
          <Text textStyle='label'>No chats in this project yet</Text>
          <Text textStyle='body-sm' className='aiChatMuted'>Chats you start here use the instructions and files of the project.</Text>
          <Button size='sm' variant='primary' appearance='ghost' className='aiChatProjectEmptyAction' onClick={onNewChat}>
            <Icon size='sm'><SquarePenIcon /></Icon>
            Start a chat
          </Button>
        </div>
      ) : (
        <ul className='aiChatProjectChatList'>
          {chats.map((chat) => (
            <li key={chat.id}>
              <Button size='sm' variant='secondary' appearance='transparent' className='aiChatProjectChat' onClick={() => onOpen(chat.id)}>
                <Icon size='sm' className='aiChatMuted'><MessageSquareIcon /></Icon>
                <span className='aiChatTruncate' dir='auto'>{chat.title}</span>
                <Text textStyle='caption' className='aiChatMuted aiChatNumber'>{updatedLabel(chat.updatedAt)}</Text>
                <Icon size='xs' className='aiChatMuted aiChatMirror'><ChevronRightIcon /></Icon>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function SideSkeleton() {
  return (
    <div className='aiChatProjectSide' aria-busy='true' aria-label='Loading project'>
      <div className='aiChatProjectCard'>
        <Text textStyle='label'><Skeleton>Instructions</Skeleton></Text>
        <Skeleton className='aiChatProjectSkeletonBox' />
      </div>
      <div className='aiChatProjectCard'>
        <Text textStyle='label'><Skeleton>Knowledge</Skeleton></Text>
        <Skeleton className='aiChatProjectSkeletonDrop' />
        {['tokens-reference.pdf', 'component-guidelines.md'].map((name) => (
          <Text key={name} textStyle='body-sm'><Skeleton>{name}</Skeleton></Text>
        ))}
      </div>
    </div>
  );
}

interface ProjectPageProps {
  api: Api
  project: Project
  hue: Hue
  chats: Conversation[]
  onOpenChat: (id: string) => void
  onNewChat: () => void
  onNotify: (message: string) => void
}

export function ProjectPage({ api, project, hue, chats, onOpenChat, onNewChat, onNotify }: ProjectPageProps) {
  const state = useProject(api, project.id);
  const { load } = state;
  const files = load.status === 'ready' ? load.details.files.length : null;
  let meta = plural(project.chats, 'chat');
  if (files !== null) meta = `${meta} · ${plural(files, 'file')}`;

  let side = <SideSkeleton />;
  if (load.status === 'error') {
    side = (
      <div className='aiChatProjectSide'>
        <Alert variant='error' appearance='surface' textStyle='label'>
          <AlertIcon><CircleAlertIcon /></AlertIcon>
          <AlertContent>
            <Text>Couldn’t load the project</Text>
            <Text textStyle='body-sm'>Instructions and files are safe. Try loading them again.</Text>
            <Button size='sm' variant='secondary' appearance='ghost' className='aiChatHistoryRetry' onClick={state.retryLoad}>Retry</Button>
          </AlertContent>
        </Alert>
      </div>
    );
  }
  if (load.status === 'ready') {
    side = (
      <div className='aiChatProjectSide'>
        <ProjectInstructions
          instructions={load.details.instructions}
          saving={state.saving}
          failed={state.saveFailed}
          onSave={(text) => state.saveInstructions(text, () => onNotify('Instructions saved'))}
        />
        <KnowledgeFiles files={load.details.files} onAdd={state.addFiles} onRetry={state.retryFile} onRemove={state.removeFile} />
      </div>
    );
  }

  return (
    <div className='aiChatScroll'>
      <div className='aiChatProjectPage'>
        <header className='aiChatProjectHeader'>
          <span className='aiChatProjectIcon' data-hue={hue} aria-hidden='true'><Icon><FolderIcon /></Icon></span>
          <div className='aiChatProjectTitle'>
            <Heading as='h1' textStyle='title' className='aiChatBreak' dir='auto'>{project.name}</Heading>
            <Text textStyle='caption' className='aiChatMuted aiChatNumber'>{meta}</Text>
          </div>
          <Button size='sm' className='aiChatProjectNew' onClick={onNewChat}>
            <Icon size='sm'><SquarePenIcon /></Icon>
            New chat in project
          </Button>
        </header>
        <div className='aiChatProjectGrid'>
          <ProjectChats chats={chats} onOpen={onOpenChat} onNewChat={onNewChat} />
          {side}
        </div>
      </div>
    </div>
  );
}
