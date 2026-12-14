import { useState } from 'react'
import { Progress, ProgressTrack } from '@vega-ui/react'
import { range, type Scenarios } from '../scenario.ts'

const VALUES = [20, 80]

const ProgressValue = ({ count, native }: { count: number, native: boolean }) => {
  const [step, setStep] = useState(0)
  const value = VALUES[step % VALUES.length]

  return (
    <>
      <button type='button' data-next onClick={() => setStep(step + 1)}>Next</button>
      {range(count).map((index) => {
        if (native) return <progress key={index} aria-label={`Upload ${index}`} value={value} max={100} style={{ width: 250, display: 'block' }} />
        return <Progress key={index} aria-label={`Upload ${index}`} value={value} max={100} style={{ width: 250 }}><ProgressTrack /></Progress>
      })}
    </>
  )
}

export const scenarios: Scenarios = {
  progressValue: {
    vega: (count) => <ProgressValue count={count} native={false} />,
    native: (count) => <ProgressValue count={count} native />,
  },
}
