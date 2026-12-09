export interface Hierarchy<Key> {
  readonly parent: ReadonlyMap<Key, Key>
  readonly children: ReadonlyMap<Key | null, readonly Key[]>
  readonly level: ReadonlyMap<Key, number>
  readonly position: ReadonlyMap<Key, number>
}

export interface HierarchySpec<Item, Key> {
  key(item: Item): Key
  parent(item: Item): Key | null
}

export interface HierarchySource<Item, Key> {
  of(items: readonly Item[]): Hierarchy<Key>
}

const build = <Item, Key>(items: readonly Item[], spec: HierarchySpec<Item, Key>): Hierarchy<Key> => {
  const parent = new Map<Key, Key>()
  const children = new Map<Key | null, Key[]>()
  const level = new Map<Key, number>()
  const position = new Map<Key, number>()

  for (const item of items) {
    const key = spec.key(item)
    const owner = spec.parent(item)
    if (owner !== null) parent.set(key, owner)

    const siblings = children.get(owner) ?? []
    siblings.push(key)
    children.set(owner, siblings)
    position.set(key, siblings.length)
  }

  const levelOf = (key: Key): number => {
    const known = level.get(key)
    if (known !== undefined) return known

    const owner = parent.get(key)
    const found = owner === undefined ? 1 : levelOf(owner) + 1
    level.set(key, found)

    return found
  }

  for (const item of items) levelOf(spec.key(item))

  return { parent, children, level, position }
}

export const hierarchy = <Item, Key>(spec: HierarchySpec<Item, Key>): HierarchySource<Item, Key> => {
  const cache = new WeakMap<readonly Item[], Hierarchy<Key>>()

  return {
    of(items) {
      const cached = cache.get(items)
      if (cached) return cached

      const built = build(items, spec)
      cache.set(items, built)

      return built
    },
  }
}
