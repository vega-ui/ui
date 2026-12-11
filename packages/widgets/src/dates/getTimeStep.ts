export type TimeStep = number | 'any'

export const getTimeStep = (step: TimeStep | undefined, seconds: boolean) => {
  if (step === 'any') return 1
  if (step !== undefined && step > 0) return step
  if (seconds) return 1

  return 60
}
