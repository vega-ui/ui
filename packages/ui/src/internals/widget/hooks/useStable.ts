import { useRef } from 'react'

const shallowEqual = (a: object, b: object) => {
  const keys = Object.keys(a)
  return keys.length === Object.keys(b).length && keys.every((key) => Object.is((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]))
}

export const useStable = <Data>(data: Data): Data => {
  const kept = useRef(data)
  const same = typeof data === 'object' && data !== null && typeof kept.current === 'object' && kept.current !== null ? shallowEqual(data, kept.current) : Object.is(data, kept.current)
  if (!same) kept.current = data

  return kept.current
}
