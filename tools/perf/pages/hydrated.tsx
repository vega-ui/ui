import { useLayoutEffect, type ReactNode } from 'react'

export const Hydrated = ({ children }: { children: ReactNode }) => {
  useLayoutEffect(() => {
    performance.mark('hydrated')
  }, [])

  return children
}
