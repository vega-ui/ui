const COMPONENT_TAGS = new Set([0, 1, 11, 14, 15])
const PERFORMED_WORK = 1

interface Fiber {
  tag: number
  flags: number
  child: Fiber | null
  sibling: Fiber | null
  alternate: Fiber | null
}

export const renders = { commits: 0, components: 0 }

const countRendered = (root: Fiber) => {
  let rendered = 0
  const stack: Fiber[] = [root]

  while (stack.length > 0) {
    const fiber = stack.pop()!
    const fresh = fiber.alternate === null

    if (COMPONENT_TAGS.has(fiber.tag) && (fresh || (fiber.flags & PERFORMED_WORK) !== 0)) rendered += 1
    if (fiber.child && (fresh || fiber.child !== fiber.alternate!.child)) stack.push(fiber.child)
    if (fiber.sibling) stack.push(fiber.sibling)
  }

  return rendered
}

Object.assign(window, {
  __REACT_DEVTOOLS_GLOBAL_HOOK__: {
    isDisabled: false,
    supportsFiber: true,
    renderers: new Map(),
    inject: () => 1,
    checkDCE: () => {},
    onScheduleFiberRoot: () => {},
    onCommitFiberUnmount: () => {},
    onPostCommitFiberRoot: () => {},
    onCommitFiberRoot: (_id: number, root: { current: Fiber }) => {
      renders.commits += 1
      renders.components += countRendered(root.current)
    },
  },
})
