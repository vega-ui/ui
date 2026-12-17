import type { ReactNode } from 'react';
import { Button, Heading, Icon, Text } from '@vega-ui/react';
import { FolderIcon, XIcon } from '@vega-ui/icons';
import { suggestions, type Project, type Suggestion } from '../data';
import { projectHue } from '../hues';

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';

  return 'Good evening';
};

interface NewChatPageProps {
  name: string | null
  composer: ReactNode
  temporary: boolean
  project: Project | null
  onSuggestion: (suggestion: Suggestion) => void
  onLeaveProject: () => void
}

export function NewChatPage({ name, composer, temporary, project, onSuggestion, onLeaveProject }: NewChatPageProps) {
  const firstName = name ? name.split(' ')[0] : null;
  let title = firstName ? `${greeting()}, ${firstName}` : greeting();
  let subtitle: string | null = null;
  if (temporary) {
    title = 'Temporary chat';
    subtitle = 'It won’t appear in your history, and Vega won’t remember it.';
  }

  return (
    <div className='aiChatScroll'>
      <div className='aiChatWelcome'>
        <div className='aiChatWelcomeIntro'>
          <Heading as='h1' textStyle='heading-lg' className='aiChatBreak' dir='auto'>{title}</Heading>
          {subtitle && <Text textStyle='body' className='aiChatMuted'>{subtitle}</Text>}
          {project && !temporary && (
            <div className='aiChatProjectChip'>
              <Icon size='xs' className='aiChatProjectFolder' data-hue={projectHue(project.id)}><FolderIcon /></Icon>
              <Text textStyle='label-sm' className='aiChatTruncate' dir='auto'>{project.name}</Text>
              <Button square size='sm' variant='secondary' appearance='ghost' className='aiChatClose' aria-label={`Leave ${project.name}`} onClick={onLeaveProject}>
                <Icon size='xs'><XIcon strokeWidth={2.5} /></Icon>
              </Button>
            </div>
          )}
        </div>
        {composer}
        <ul className='aiChatSuggestions' aria-label='Suggestions'>
          {suggestions.map((suggestion) => (
            <li key={suggestion.id}>
              <button type='button' className='aiChatSuggestion' onClick={() => onSuggestion(suggestion)}>
                <Text textStyle='label'>{suggestion.title}</Text>
                <Text textStyle='body-sm' className='aiChatMuted'>{suggestion.description}</Text>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
