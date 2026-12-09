import { Collection } from './collection'
import { Hierarchy } from './hierarchy'

const NO_CHILDREN: readonly never[] = []

export const parentOf = <Key>(tree: Hierarchy<Key>, key: Key): Key | null => tree.parent.get(key) ?? null

export const childrenOf = <Key>(tree: Hierarchy<Key>, key: Key | null): readonly Key[] => tree.children.get(key) ?? NO_CHILDREN

export const siblingsOf = <Key>(tree: Hierarchy<Key>, key: Key): readonly Key[] => childrenOf(tree, parentOf(tree, key))

export const levelOf = <Key>(tree: Hierarchy<Key>, key: Key): number | undefined => tree.level.get(key)

export const positionOf = <Key>(tree: Hierarchy<Key>, key: Key): number | undefined => tree.position.get(key)

export const ancestorsOf = <Key>(tree: Hierarchy<Key>, key: Key): Key[] => {
  const found: Key[] = []

  for (let owner = tree.parent.get(key); owner !== undefined; owner = tree.parent.get(owner)) found.push(owner)

  return found
}

interface VisibleEntry {
  readonly tree: Hierarchy<unknown>
  readonly expanded: readonly unknown[]
  readonly visible: Collection<unknown>
}

const visibleCache = new WeakMap<Collection<unknown>, VisibleEntry>()

export const visibleOf = <Key>(items: Collection<Key>, tree: Hierarchy<Key>, expanded: readonly Key[]): Collection<Key> => {
  const cached = visibleCache.get(items)
  if (cached && cached.tree === tree && cached.expanded === expanded) return cached.visible as Collection<Key>

  const open = new Set(expanded)
  const shown = (key: Key) => ancestorsOf(tree, key).every((owner) => open.has(owner))
  const order = items.order.filter(shown)
  const visible: Collection<Key> = {
    order,
    index: new Map(order.map((key, position) => [key, position])),
    disabled: items.disabled,
    labels: items.labels,
  }

  visibleCache.set(items, { tree, expanded, visible })

  return visible
}
