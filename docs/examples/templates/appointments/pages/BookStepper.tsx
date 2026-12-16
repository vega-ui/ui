import { ButtonBase, Icon, Text } from '@vega-ui/react';
import { CheckIcon } from '@vega-ui/icons';

export type BookStep = 'service' | 'specialist' | 'time' | 'details';

const steps: { value: BookStep, label: string }[] = [
  { value: 'service', label: 'Service' },
  { value: 'specialist', label: 'Specialist' },
  { value: 'time', label: 'Date & time' },
  { value: 'details', label: 'Details' },
];

const stateOf = (index: number, reached: number, current: boolean) => {
  if (current) return 'current';
  if (index < reached) return 'done';
  return 'upcoming';
};

interface BookStepperProps {
  step: BookStep
  reached: number
  onChangeStep: (step: BookStep) => void
}

export function BookStepper({ step, reached, onChangeStep }: BookStepperProps) {
  return (
    <nav aria-label='Booking steps' className='appointmentsStepperNav'>
      <ol className='appointmentsStepper'>
        {steps.map((item, index) => {
          const current = item.value === step;
          const done = index < reached;
          const state = stateOf(index, reached, current);

          return (
            <li key={item.value} className='appointmentsStepperItem' data-state={state}>
              <ButtonBase
                type='button'
                variant='secondary'
                appearance='transparent'
                disabled={!done}
                aria-current={current ? 'step' : undefined}
                onClick={() => onChangeStep(item.value)}
                className='appointmentsStepperButton'
              >
                <span className='appointmentsStepperMark' aria-hidden='true'>
                  {done ? <Icon size='xs'><CheckIcon strokeWidth={3} /></Icon> : index + 1}
                </span>
                <Text textStyle='label' className='appointmentsStepperLabel'>{item.label}</Text>
              </ButtonBase>
            </li>
          );
        })}
      </ol>
      <Text textStyle='label-sm' className='appointmentsStepperCount appointmentsMuted'>Step {reached + 1} of {steps.length}</Text>
    </nav>
  );
}
