import { useId, type ReactNode } from 'react';
import { ButtonBase, Icon, Text } from '@vega-ui/react';
import { ClipboardListIcon, NotebookPenIcon, ScaleIcon, TargetIcon } from '@vega-ui/icons';
import { createBlock, type Block } from '../data';

interface Template {
  title: string
  hint: string
  icon: ReactNode
  blocks: () => Block[]
}

const templates: Template[] = [
  {
    title: 'Meeting notes',
    hint: 'Agenda, notes and action items',
    icon: <NotebookPenIcon />,
    blocks: () => [
      createBlock('heading2', 'Agenda'),
      createBlock('bullet', ''),
      createBlock('heading2', 'Notes'),
      createBlock('paragraph', ''),
      createBlock('heading2', 'Action items'),
      createBlock('todo', ''),
    ],
  },
  {
    title: 'Project brief',
    hint: 'Problem, goals and scope',
    icon: <TargetIcon />,
    blocks: () => [
      createBlock('callout', 'One paragraph that explains the project to someone who has never heard of it.'),
      createBlock('heading2', 'Problem'),
      createBlock('paragraph', ''),
      createBlock('heading2', 'Goals'),
      createBlock('bullet', ''),
      createBlock('heading2', 'Out of scope'),
      createBlock('bullet', ''),
    ],
  },
  {
    title: 'To-do list',
    hint: 'A simple checklist',
    icon: <ClipboardListIcon />,
    blocks: () => [createBlock('todo', ''), createBlock('todo', ''), createBlock('todo', '')],
  },
  {
    title: 'Decision record',
    hint: 'Context, options and outcome',
    icon: <ScaleIcon />,
    blocks: () => [
      createBlock('heading2', 'Context'),
      createBlock('paragraph', ''),
      createBlock('heading2', 'Options'),
      createBlock('bullet', ''),
      createBlock('heading2', 'Decision'),
      createBlock('quote', ''),
    ],
  },
];

export function EmptyTemplates({ onApply }: { onApply: (title: string, blocks: Block[]) => void }) {
  const titleId = useId();

  return (
    <section className='docsTemplates' aria-labelledby={titleId}>
      <Text id={titleId} textStyle='caption' className='docsMuted'>Start with a template</Text>
      <div className='docsTemplateGrid'>
        {templates.map((template) => (
          <ButtonBase
            key={template.title}
            variant='secondary'
            appearance='transparent'
            className='docsTemplate'
            onClick={() => onApply(template.title, template.blocks())}
          >
            <Icon size='sm' className='docsMuted'>{template.icon}</Icon>
            <span className='docsTemplateText'>
              <Text textStyle='label-sm' className='docsEllipsis'>{template.title}</Text>
              <Text textStyle='caption' className='docsMuted docsEllipsis'>{template.hint}</Text>
            </span>
          </ButtonBase>
        ))}
      </div>
    </section>
  );
}
