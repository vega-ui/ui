import { onTestFinished } from 'vitest'

const COMPONENT_TAGS = new Set([0, 1, 11, 14, 15])
const PERFORMED_WORK = 1

interface ComponentType {
  readonly displayName?: string
  readonly name?: string
  readonly type?: ComponentType
  readonly render?: ComponentType
}

interface Fiber {
  readonly tag: number
  readonly flags: number
  readonly key: string | null
  readonly type: ComponentType | null
  readonly return: Fiber | null
  readonly child: Fiber | null
  readonly sibling: Fiber | null
  readonly alternate: Fiber | null
}

interface DevtoolsHook {
  onCommitFiberRoot?(id: number, root: { current: Fiber }, ...rest: unknown[]): unknown
  [name: string]: unknown
}

const listeners = new Set<(name: string, key: string | undefined) => void>()

const nameOf = (type: ComponentType | null): string | undefined => {
  if (!type) return undefined

  return type.displayName ?? type.name ?? nameOf(type.type ?? type.render ?? null)
}

const keyOf = (fiber: Fiber | null): string | undefined => {
  if (!fiber) return undefined
  if (fiber.key !== null) return fiber.key

  return keyOf(fiber.return)
}

const reportRendered = (root: Fiber) => {
  const stack: Fiber[] = [root]

  while (stack.length > 0) {
    const fiber = stack.pop()!
    const fresh = fiber.alternate === null
    const name = nameOf(fiber.type)

    if (name && COMPONENT_TAGS.has(fiber.tag) && (fresh || (fiber.flags & PERFORMED_WORK) !== 0)) {
      const key = keyOf(fiber)
      for (const listener of listeners) listener(name, key)
    }
    if (fiber.child && (fresh || fiber.child !== fiber.alternate!.child)) stack.push(fiber.child)
    if (fiber.sibling) stack.push(fiber.sibling)
  }
}

const target = window as unknown as { __REACT_DEVTOOLS_GLOBAL_HOOK__?: DevtoolsHook }
const hook: DevtoolsHook = target.__REACT_DEVTOOLS_GLOBAL_HOOK__ ?? {
  isDisabled: false,
  supportsFiber: true,
  renderers: new Map(),
  inject: () => 1,
  checkDCE: () => {},
  onScheduleFiberRoot: () => {},
  onCommitFiberUnmount: () => {},
  onPostCommitFiberRoot: () => {},
}
const previous = hook.onCommitFiberRoot
hook.onCommitFiberRoot = (id, root, ...rest) => {
  if (listeners.size > 0) reportRendered(root.current)
  return previous?.(id, root, ...rest)
}
target.__REACT_DEVTOOLS_GLOBAL_HOOK__ = hook

export const countComponentRenders = () => {
  const counts = new Map<string, number>()
  const keyed = new Map<string, Map<string, number>>()
  const listener = (name: string, key: string | undefined) => {
    counts.set(name, (counts.get(name) ?? 0) + 1)
    if (key === undefined) return

    const byKey = keyed.get(name) ?? new Map<string, number>()
    keyed.set(name, byKey.set(key, (byKey.get(key) ?? 0) + 1))
  }
  listeners.add(listener)
  onTestFinished(() => {
    listeners.delete(listener)
  })

  return {
    counts: () => Object.fromEntries(counts),
    keysOf: (name: string) => Object.fromEntries(keyed.get(name) ?? []),
    clear: () => {
      counts.clear()
      keyed.clear()
    },
  }
}
