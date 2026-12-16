import { useId } from 'react';
import { Button, Icon, Progress, ProgressTrack, Text } from '@vega-ui/react';
import { CheckIcon } from '@vega-ui/icons';
import { STEPS } from './form';

const stateOf = (index: number, step: number) => {
  if (index === step) return 'current';
  if (index < step) return 'done';
  return 'upcoming';
};

interface CheckoutProgressProps {
  step: number
  onChangeStep(step: number): void
}

export function CheckoutProgress({ step, onChangeStep }: CheckoutProgressProps) {
  const labelId = useId();

  return (
    <div className='storeProgress'>
      <div className='storeProgressHead'>
        <Text id={labelId} textStyle='label'>{`Step ${step + 1} of ${STEPS.length} · ${STEPS[step]}`}</Text>
      </div>
      <Progress size='sm' value={((step + 1) / STEPS.length) * 100} aria-labelledby={labelId}>
        <ProgressTrack />
      </Progress>
      <ol className='storeSteps' aria-label='Checkout steps'>
        {STEPS.map((name, index) => {
          const done = index < step;
          const current = index === step;

          return (
            <li key={name} className='storeStep' data-state={stateOf(index, step)}>
              <Button
                size='sm'
                variant='secondary'
                appearance='transparent'
                aria-current={current ? 'step' : undefined}
                aria-disabled={index > step || undefined}
                className='storeStepButton'
                onClick={() => {
                  if (done) onChangeStep(index);
                }}
              >
                <span className='storeStepMark' aria-hidden>
                  {done ? <Icon size='xs'><CheckIcon strokeWidth={3} /></Icon> : index + 1}
                </span>
                {name}
              </Button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
