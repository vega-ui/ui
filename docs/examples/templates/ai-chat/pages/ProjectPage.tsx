import { useId } from 'react';
import { Alert, AlertContent, AlertIcon, Button, Heading, Icon, Skeleton, Text } from '@vega-ui/react';
import { ChevronRightIcon, CircleAlertIcon, MessageSquareIcon, SquarePenIcon } from '@vega-ui/icons';
import { dateLabel, formatCount, type Api, type Conversation, type Project } from '../data';
import { KnowledgeFiles } from './project/KnowledgeFiles';
import { ProjectInstructions } from './project/ProjectInstructions';
import { useProject } from './project/useProject';

const plural = (count: number, noun: string) => `${formatCount.format(count)} ${count === 1 ? noun : `${noun}s`}`;

function ProjectChats({ chats, onOpen, onNewChat }: { chats: Conversation[], onOpen: (id: string) => void, onNewChat: () => void }) {
  const id = useId();

  return (
    <section className='aiChatGroup' aria-labelledby={`${id}-title`}>
      <Heading id={`${id}-title`} as='h2' textStyle='label' className='aiChatGroupTitle'>Chats</Heading>
      {chats.length === 0 ? (
        <div className='aiChatGroupBody aiChatProjectEmpty'>
          <span className='aiChatEmptyIcon' aria-hidden='true'><Icon><MessageSquareIcon /></Icon></span>
          <Text textStyle='label'>No chats in this project yet</Text>
          <Text textStyle='body-sm' className='aiChatMuted'>Chats you start here use the instructions and files of the project.</Text>
          <Button size='sm' variant='primary' appearance='ghost' className='aiChatProjectEmptyAction' onClick={onNewChat}>
            <Icon size='sm'><SquarePenIcon /></Icon>
            Start a chat
          </Button>
        </div>
      ) : (
        <ul className='aiChatGroupBody'>
          {chats.map((chat) => (
            <li key={chat.id} className='aiChatGroupItem'>
              <button type='button' className='aiChatGroupRow' onClick={() => onOpen(chat.id)}>
                <span className='aiChatRowText'>
                  <span className='aiChatRowTop'>
                    <Text textStyle='label' className='aiChatTruncate aiChatRowTitle' dir='auto'>{chat.title}</Text>
                    <Text textStyle='caption' className='aiChatRowDate aiChatNumber' dir='auto'>{dateLabel(chat.updatedAt)}</Text>
                  </span>
                  <Text textStyle='body-sm' className='aiChatTruncate aiChatRowSnippet' dir='auto'>{chat.snippet ?? 'No reply yet'}</Text>
                </span>
                <Icon size='xs' className='aiChatQuiet aiChatMirror'><ChevronRightIcon /></Icon>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function DetailsSkeleton() {
  return (
    <div className='aiChatProjectDetails' aria-busy='true' aria-label='Loading project'>
      <div className='aiChatGroup'>
        <Text textStyle='label' className='aiChatGroupTitle'><Skeleton>Instructions</Skeleton></Text>
        <Skeleton className='aiChatProjectSkeletonBox' />
      </div>
      <div className='aiChatGroup'>
        <Text textStyle='label' className='aiChatGroupTitle'><Skeleton>Knowledge</Skeleton></Text>
        <Skeleton className='aiChatProjectSkeletonDrop' />
      </div>
    </div>
  );
}

interface ProjectPageProps {
  api: Api
  project: Project
  chats: Conversation[]
  onOpenChat: (id: string) => void
  onNewChat: () => void
  onNotify: (title: string, undo?: () => void) => void
}

export function ProjectPage({ api, project, chats, onOpenChat, onNewChat, onNotify }: ProjectPageProps) {
  const state = useProject(api, project.id);
  const { load } = state;
  const files = load.status === 'ready' ? load.details.files.length : null;
  let meta = plural(project.chats, 'chat');
  if (files !== null) meta = `${meta} · ${plural(files, 'file')}`;

  const removeFile = (id: string) => {
    if (load.status !== 'ready') return;

    const index = load.details.files.findIndex((file) => file.id === id);
    const file = load.details.files[index];
    state.removeFile(id);
    if (file?.status === 'ready') onNotify(`Removed ${file.name}`, () => state.restoreFile(file, index));
  };

  let details = <DetailsSkeleton />;
  if (load.status === 'error') {
    details = (
      <div className='aiChatProjectDetails'>
        <Alert variant='error' textStyle='label'>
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
    details = (
      <div className='aiChatProjectDetails'>
        <ProjectInstructions
          instructions={load.details.instructions}
          saving={state.saving}
          failed={state.saveFailed}
          onSave={(text) => state.saveInstructions(text, () => onNotify('Instructions saved'))}
        />
        <KnowledgeFiles files={load.details.files} onAdd={state.addFiles} onRetry={state.retryFile} onRemove={removeFile} />
      </div>
    );
  }

  return (
    <div className='aiChatScroll'>
      <div className='aiChatProjectPage'>
        <header className='aiChatProjectHeader'>
          <div className='aiChatProjectTitle'>
            <Heading as='h1' textStyle='heading' className='aiChatBreak' dir='auto'>{project.name}</Heading>
            <Text textStyle='body-sm' className='aiChatMuted aiChatNumber'>{meta}</Text>
          </div>
          <Button size='sm' className='aiChatProjectNew' onClick={onNewChat}>
            <Icon size='sm'><SquarePenIcon /></Icon>
            New chat
          </Button>
        </header>
        <ProjectChats chats={chats} onOpen={onOpenChat} onNewChat={onNewChat} />
        {details}
      </div>
    </div>
  );
}
