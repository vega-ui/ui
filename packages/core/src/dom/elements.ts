import { Part } from '../output'
import { Bound, Elements } from './connect'

export interface Entry<Key, Data> {
  readonly key: Key
  readonly data: Data
  readonly parts?: readonly string[]
}

interface Registered<Key, Data> extends Entry<Key, Data> {
  readonly element: Element
}

export interface ElementRegistry<Key, Data = undefined> extends Elements<Key> {
  setRoot(element: Element | null, name?: string, output?: Part<unknown, Key>): void
  setPart(name: string, element: Element | null, output?: Part<unknown, Key>, key?: Key): void
  setItem(key: Key, element: Element | null, data?: Data, output?: Part<unknown, Key>): () => void
  entries(): readonly Entry<Key, Data>[]
  within(container: Element): Key[]
  readonly version: number
  subscribe(listener: () => void): () => void
}

const byPosition = <Key, Data>(first: Registered<Key, Data>, second: Registered<Key, Data>) => {
  if (first.element === second.element) return 0
  return first.element.compareDocumentPosition(second.element) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
}

const registries = new WeakMap<Element, Set<Elements<unknown>>>()

export const registriesOf = (root: Element): readonly Elements<unknown>[] => [...(registries.get(root) ?? [])]

export const ROOT = 'root'

export const createElements = <Key, Data = undefined>(): ElementRegistry<Key, Data> => {
  const roots = new Map<string, Element>()
  let version = 0
  let ordered: readonly Entry<Key, Data>[] | null = []
  const parts = new Map<string, Element>()
  const keyedParts = new Map<string, Map<Key, Element>>()
  const names = new Map<Element, string>()
  const items = new Map<Key, Registered<Key, Data>>()
  const keys = new Map<Element, Key>()
  const bindings = new Map<Element, Bound<Key>>()
  const listeners = new Set<() => void>()
  const rootListeners = new Set<() => void>()

  const notify = () => {
    version++
    for (const listener of listeners) listener()
  }

  const changed = () => {
    ordered = null
    notify()
  }

  const entryOf = (key: Key, data: Data): Entry<Key, Data> => {
    const named: string[] = []
    for (const [name, keyed] of keyedParts) {
      if (keyed.has(key)) named.push(name)
    }

    return named.length === 0 ? { key, data } : { key, data, parts: named }
  }

  const sorted = () => [...items.values()].sort(byPosition).map(({ key, data }) => entryOf(key, data))

  const partsChanged = (key: Key) => {
    if (!items.has(key)) return

    if (ordered) ordered = ordered.map((entry) => (entry.key === key ? entryOf(entry.key, entry.data) : entry))
    notify()
  }

  const sameParts = (first: Entry<Key, Data>, second: Entry<Key, Data>) => (first.parts ?? []).join() === (second.parts ?? []).join()

  const holdsItem = (node: Node) => {
    if (!(node instanceof Element)) return false
    if (keys.has(node)) return true

    for (const entry of items.values()) {
      if (node.contains(entry.element)) return true
    }

    return false
  }

  const movesItems = (records: MutationRecord[]) => records.some((record) => [...record.addedNodes].some(holdsItem))

  const reorder = () => {
    const current = ordered
    if (!current) return

    const next = sorted()
    if (next.length === current.length && next.every((entry, position) => entry.key === current[position].key && entry.data === current[position].data && sameParts(entry, current[position]))) return

    ordered = next
    notify()
  }

  let observer: MutationObserver | null = null

  const observeRoots = () => {
    if (!observer) return

    observer.disconnect()
    for (const root of roots.values()) observer.observe(root, { childList: true, subtree: true })
  }

  const startObserving = () => {
    if (observer || typeof MutationObserver === 'undefined') return

    observer = new MutationObserver((records) => {
      if (movesItems(records)) reorder()
    })
    observeRoots()
  }

  const bind = (element: Element, key: Key | undefined, output: Part<unknown, Key> | undefined, data?: Data) => {
    if (output) bindings.set(element, { element, key, output, data })
  }

  const remove = (key: Key) => {
    const previous = items.get(key)
    if (!previous) return

    items.delete(key)
    keys.delete(previous.element)
    bindings.delete(previous.element)
  }

  const setKeyedPart = (name: string, key: Key, element: Element | null, output?: Part<unknown, Key>) => {
    const keyed = keyedParts.get(name) ?? new Map<Key, Element>()
    keyedParts.set(name, keyed)

    const previous = keyed.get(key)
    if (previous) {
      names.delete(previous)
      bindings.delete(previous)
    }

    if (!element) {
      keyed.delete(key)
      if (previous) partsChanged(key)
      return
    }

    keyed.set(key, element)
    names.set(element, name)
    bind(element, key, output)
    if (!previous) partsChanged(key)
  }

  const setPart = (name: string, element: Element | null, output?: Part<unknown, Key>, key?: Key) => {
    if (key !== undefined) return setKeyedPart(name, key, element, output)

    const previous = parts.get(name)
    if (previous) {
      names.delete(previous)
      bindings.delete(previous)
    }

    if (element) {
      parts.set(name, element)
      names.set(element, name)
      bind(element, undefined, output)
    } else {
      parts.delete(name)
    }
  }

  const registry: ElementRegistry<Key, Data> = {
    rootOf(node) {
      let nearest: Element | undefined
      for (const root of roots.values()) {
        if (!root.contains(node)) continue
        if (!nearest || nearest.contains(root)) nearest = root
      }

      return nearest
    },

    part: (name, key) => (key === undefined ? parts.get(name) : keyedParts.get(name)?.get(key)) ?? null,
    item: (key) => items.get(key)?.element ?? null,
    keyOf: (element) => keys.get(element),
    bound: () => bindings.values(),
    boundOf: (element) => bindings.get(element),
    partOf: (element) => names.get(element),
    roots: () => roots.values(),

    watchRoots(listener) {
      rootListeners.add(listener)
      return () => rootListeners.delete(listener)
    },

    get version() {
      return version
    },

    entries() {
      if (!ordered) ordered = sorted()
      return ordered
    },

    within(container) {
      return registry.entries().filter((entry) => container.contains(items.get(entry.key)?.element ?? null)).map((entry) => entry.key)
    },

    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },

    setRoot(element, name = ROOT, output) {
      const previous = roots.get(name) ?? null
      if (element === previous) return
      if (observer && movesItems(observer.takeRecords())) reorder()

      if (previous) registries.get(previous)?.delete(registry)
      if (element) roots.set(name, element)
      else roots.delete(name)
      setPart(name, element, output)
      if (element) registries.set(element, (registries.get(element) ?? new Set()).add(registry))

      observeRoots()
      for (const listener of rootListeners) listener()
    },

    setPart,

    setItem(key, element, data, output) {
      const previous = items.get(key)
      const unregister = () => {
        if (items.get(key)?.element !== element) return
        remove(key)
        changed()
      }

      if (previous && previous.element === element && previous.data === data && bindings.get(element)?.output === output) return unregister

      remove(key)

      if (element) {
        startObserving()
        items.set(key, { key, element, data: data as Data })
        keys.set(element, key)
        bind(element, key, output, data)
      }

      changed()

      return unregister
    },
  }

  return registry
}
