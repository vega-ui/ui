import {
  collection,
  Collection,
  controlled,
  defineWidget,
  Entry,
  Field,
  focus,
  handled,
  hierarchy,
  idOf,
  internal,
  Invariant,
  keep,
  key,
  lifecycle,
  listening,
  nav,
  presence,
  Reader,
  Result,
  roving,
  selection,
  SelectionMode,
  source,
  state,
  tree,
  typeahead,
  TYPEAHEAD,
  watch,
} from '@vega-ui/core'
import * as act from '@vega-ui/core/act'
import * as pointer from '@vega-ui/core/pointer'

export type TreeSelection = 'single' | 'multiple'

export type TreeSelected = string | null | readonly string[]

export interface TreeItemData {
  readonly parent: string | null
  readonly disabled: boolean
  readonly label: string
}

export const LABEL = 'label'
export const TRIGGER = 'trigger'
export const GROUP = 'group'

export type TreeEntry = Entry<string, TreeItemData>

export interface TreeItemRenderData {
  readonly disabled: boolean
  readonly ancestors: readonly string[]
}

const entries = source({
  key: (entry: TreeEntry) => entry.key,
  label: (entry) => entry.data.label,
})

const nodes = hierarchy({
  key: (entry: TreeEntry) => entry.key,
  parent: (entry) => entry.data.parent,
})

const NO_KEYS: readonly string[] = []

export const treeShape = state({
  options: { items: [] as readonly TreeEntry[], selection: undefined as TreeSelection | undefined, disabled: false, typeahead: true },
  owns: { expanded: controlled(NO_KEYS), value: controlled(null as TreeSelected) },
  internal: { active: internal(null as string | null), anchor: internal(null as string | null), typed: internal(''), shown: internal(null as readonly string[] | null), closing: internal(NO_KEYS) },
  collection: (options) => entries.of(options.items),
  parts: [LABEL, TRIGGER, GROUP],
})

type TreeSnapshot = typeof treeShape.__snapshot

const hierarchyOf = (state: TreeSnapshot) => nodes.of(state.options.items)

const entryOf = (state: TreeSnapshot, node: string): TreeEntry | undefined => {
  const position = state.collection.index.get(node)
  return position === undefined ? undefined : state.options.items[position]
}

const sets = new WeakMap<readonly string[], ReadonlySet<string>>()

const setOf = (keys: readonly string[]): ReadonlySet<string> => {
  const cached = sets.get(keys)
  if (cached) return cached

  const created = new Set(keys)
  sets.set(keys, created)

  return created
}

const isBranch = (state: TreeSnapshot, node: string) => entryOf(state, node)?.parts?.includes(GROUP) ?? false

const isDisabled = (state: TreeSnapshot, node: string, data: Pick<TreeItemData, 'disabled'> | undefined = entryOf(state, node)?.data) => state.options.disabled || (data?.disabled ?? false)

const openOf = (state: TreeSnapshot) => state.shown ?? state.expanded

const isOpen = (state: TreeSnapshot, node: string) => setOf(openOf(state)).has(node)

const isExpanded = (state: TreeSnapshot, node: string) => isBranch(state, node) && isOpen(state, node)

const expandedOf = (state: TreeSnapshot, node: string) => {
  if (isBranch(state, node)) return isOpen(state, node)
  if (collection.has(state.collection, node) || !isOpen(state, node)) return undefined

  return true
}

const isHidden = (state: TreeSnapshot, node: string) => !isOpen(state, node) && !state.closing.includes(node)

const visible: Reader<TreeSnapshot, Collection<string>> = {
  get: (state) => tree.visibleOf(state.collection, hierarchyOf(state), openOf(state)),
}

const valuesOf = (selected: TreeSelected): readonly string[] => {
  if (selected == null) return NO_KEYS
  return typeof selected === 'string' ? [selected] : selected
}

const isSelected = (state: TreeSnapshot, node: string) => {
  if (state.value == null) return false
  if (typeof state.value === 'string') return state.value === node

  return setOf(state.value).has(node)
}

const selectedKeys: Field<TreeSnapshot, readonly string[]> = {
  name: 'value',
  get: (state) => valuesOf(state.value),
  set: (state, keys) => treeShape.value.set(state, state.options.selection === 'multiple' ? keys : (keys[0] ?? null)),
}

const modeOf: Reader<TreeSnapshot, SelectionMode | undefined> = {
  get: (state) => state.options.selection,
}

const tabStopOf = (state: TreeSnapshot) => {
  const shown = visible.get(state)
  const selected = selectedKeys.get(state).find((node) => collection.has(shown, node))

  return selected ?? collection.first(shown)
}

const current: Field<TreeSnapshot, string | null> = {
  name: 'active',
  get: (state) => state.active ?? tabStopOf(state),
  set: (state, node) => treeShape.active.set(state, node),
}

const isTabStop = (state: TreeSnapshot, node: string, data?: TreeItemRenderData) => {
  if (state.collection.order.length > 0) return current.get(state) === node
  if (data === undefined || selectedKeys.get(state)[0] !== node) return false

  return data.ancestors.every((ancestor) => isOpen(state, ancestor))
}

const tabIndexOf = (state: TreeSnapshot, node: string, data?: TreeItemRenderData) => {
  if (state.options.disabled) return undefined

  return isTabStop(state, node, data) ? 0 : -1
}

const levelOf = (state: TreeSnapshot, node: string, data?: TreeItemRenderData) => {
  if (collection.has(state.collection, node) || data === undefined) return tree.levelOf(hierarchyOf(state), node)

  return data.ancestors.length + 1
}

const setExpanded = (state: TreeSnapshot, node: string, open: boolean) => {
  if (state.expanded.includes(node) === open && isOpen(state, node) === open) return state

  const others = state.expanded.filter((expanded) => expanded !== node)
  return treeShape.expanded.set(state, open ? [...others, node] : others)
}

const toggle = (state: TreeSnapshot, node: string) => setExpanded(state, node, !isExpanded(state, node))

const moveTo = (state: TreeSnapshot, node: string) => handled(current.set(state, node), [act.focus(node)])

const crossing = listening<TreeSnapshot>([nav.crossForward, nav.crossBackward, key.asterisk], (state, input) => {
  const node = current.get(state)
  if (node === null) return undefined

  if (input.is(key.asterisk)) {
    const siblings = tree.siblingsOf(hierarchyOf(state), node).filter((sibling) => isBranch(state, sibling) && !isDisabled(state, sibling))
    return handled(siblings.reduce((next, sibling) => setExpanded(next, sibling, true), state))
  }

  if (input.is(nav.crossForward)) {
    if (!isBranch(state, node)) return handled(state)
    if (!isExpanded(state, node)) return handled(isDisabled(state, node) ? state : setExpanded(state, node, true))

    const child = tree.childrenOf(hierarchyOf(state), node)[0]
    return child === undefined ? handled(state) : moveTo(state, child)
  }

  if (!input.is(nav.crossBackward)) return undefined
  if (isExpanded(state, node) && !isDisabled(state, node)) return handled(setExpanded(state, node, false))

  const parent = tree.parentOf(hierarchyOf(state), node)
  return parent === null ? handled(state) : moveTo(state, parent)
})

const onRow = (state: TreeSnapshot, part: string | undefined, node: string) => (part === LABEL || part === TRIGGER) && collection.has(visible.get(state), node)

const pressing = listening<TreeSnapshot>([pointer.press], (state, input) => {
  if (!input.is(pointer.press) || input.key === undefined || input.inside || !onRow(state, input.part, input.key)) return undefined

  const onTrigger = input.part === TRIGGER
  if (!onTrigger && state.options.selection !== undefined) return undefined
  if (!isBranch(state, input.key) || isDisabled(state, input.key)) return onTrigger ? handled(state) : undefined

  return handled(toggle(state, input.key))
})

const activating = listening<TreeSnapshot>([key.enter], (state, input) => {
  const node = current.get(state)
  if (!input.is(key.enter) || node === null || input.inside) return undefined
  if (isDisabled(state, node)) return handled(state)

  return handled(state, [act.clickPart(LABEL, node)])
})

const entering = listening<TreeSnapshot>([focus.enter, focus.move], (state, input) => {
  if (!input.is(focus.enter) && !input.is(focus.move)) return undefined
  if (!collection.has(visible.get(state), input.key)) return undefined

  return keep(treeShape.active.set(state, input.key))
})

const typing: Reader<TreeSnapshot, boolean> = {
  get: (state) => state.options.typeahead !== false,
}

const searching = typeahead({ active: current, typed: treeShape.typed, strategy: 'focus', enabled: typing, collection: visible })

const leaving = listening<TreeSnapshot>([focus.leave], (state, input) => {
  if (!input.is(focus.leave)) return undefined

  const result = searching(state, input) ?? keep(state)
  return { ...result, state: treeShape.active.set(result.state, null) }
})


const shelterOf = (state: TreeSnapshot, node: string) => {
  if (!collection.has(state.collection, node)) return null

  const shown = visible.get(state)
  return tree.ancestorsOf(hierarchyOf(state), node).find((ancestor) => collection.has(shown, ancestor)) ?? null
}

const activeVisible: Invariant<TreeSnapshot> = {
  check: (state) => state.active === null || collection.has(visible.get(state), state.active),
  repair: (state) => treeShape.active.set(state, state.active === null ? null : shelterOf(state, state.active)),
}

const typedExpires: Invariant<TreeSnapshot> = {
  check: (state) => state.typed === '' || state.timers.has(TYPEAHEAD),
  repair: (state) => treeShape.typed.set(state, ''),
}

const unregistered = (state: TreeSnapshot) => (state.collection.order.length === 0 ? state : undefined)

const itemWatch = [
  watch.key((state: TreeSnapshot) => current.get(state)),
  watch.keys((state: TreeSnapshot) => selectedKeys.get(state)),
  watch.keys(openOf),
  watch.shared((state: TreeSnapshot) => state.settings),
  watch.shared((state: TreeSnapshot) => state.collection),
  watch.shared(unregistered),
]

export const itemPart = {
  ...treeShape.part(
    (state, node, data?: TreeItemRenderData) => {
      const nodeTree = hierarchyOf(state)
      const registered = collection.has(state.collection, node)
      const mode = state.options.selection

      return [
        idOf(state, 'item', node),
        idOf(state, LABEL, node),
        tabIndexOf(state, node, data),
        expandedOf(state, node),
        levelOf(state, node, data),
        registered ? tree.siblingsOf(nodeTree, node).length : undefined,
        tree.positionOf(nodeTree, node),
        mode === undefined ? undefined : isSelected(state, node),
        isDisabled(state, node, data),
      ] as const
    },
    ([id, labelId, tabIndex, expanded, level, size, position, selected, disabled]) => ({
      id,
      role: 'treeitem',
      tabIndex,
      'aria-labelledby': labelId,
      'aria-expanded': expanded,
      'aria-level': level,
      'aria-setsize': size,
      'aria-posinset': position,
      'aria-selected': selected,
      'aria-disabled': disabled || undefined,
    }),
  ),
  watch: itemWatch,
}

export const labelPart = {
  ...treeShape.part(
    (state, node, data?: Pick<TreeItemData, 'disabled'>) => [idOf(state, LABEL, node), expandedOf(state, node) === true, isSelected(state, node), isDisabled(state, node, data)] as const,
    ([id, expanded, selected, disabled]) => ({ id, 'data-expanded': expanded || undefined, 'data-selected': selected || undefined, 'data-disabled': disabled || undefined }),
  ),
  watch: itemWatch,
}

export const triggerPart = {
  ...treeShape.part(
    (state, node) => [isOpen(state, node)] as const,
    ([expanded]) => ({ 'aria-hidden': true, 'data-expanded': expanded || undefined }),
  ),
  watch: [watch.keys(openOf)],
}

export const groupPart = {
  ...treeShape.part(
    (state, node) => [isOpen(state, node), isHidden(state, node)] as const,
    ([expanded, hidden]) => ({ role: 'group', hidden: hidden ? 'until-found' : undefined, 'aria-hidden': hidden || undefined, 'data-expanded': expanded || undefined }),
  ),
  live: treeShape.part(
    (state, node) => [isOpen(state, node), isHidden(state, node)] as const,
    ([expanded, hidden]) => ({ hidden: hidden ? 'until-found' : undefined, 'aria-hidden': hidden || undefined, 'data-expanded': expanded || undefined }),
  ),
  watch: [watch.keys(openOf), watch.keys((state: TreeSnapshot) => state.closing)],
}

const choosing = selection<TreeSnapshot, string>({
  value: selectedKeys,
  active: current,
  anchor: treeShape.anchor,
  mode: modeOf,
  strategy: 'focus',
  keys: [key.space],
  selectable: (state, node) => collection.has(visible.get(state), node) && !isDisabled(state, node),
  all: (state) => state.collection.order.filter((node) => !isDisabled(state, node)),
  collection: visible,
})

const selecting = listening<TreeSnapshot>(choosing.listens, (state, input) => {
  if (input.is(pointer.press) && (input.key === undefined || !onRow(state, input.part, input.key))) return undefined

  return choosing(state, input)
})

const revealed = (state: TreeSnapshot, node: string | undefined) => {
  if (node === undefined || !collection.has(state.collection, node)) return undefined

  const keys = [node, ...tree.ancestorsOf(hierarchyOf(state), node)]
  return { keys, state: keys.reduce((next, key) => setExpanded(next, key, true), state) }
}

const steps = [
  entering,
  leaving,
  pressing,
  crossing,
  activating,
  roving({ active: current, strategy: 'focus', collection: visible }),
  selecting,
  searching,
]


const sheltered = (result: Result<TreeSnapshot>): Result<TreeSnapshot> => {
  const { state } = result
  const active = state.active
  if (active === null || !collection.has(state.collection, active)) return result
  if (collection.has(visible.get(state), active)) return result

  const owner = shelterOf(state, active)
  const next = treeShape.active.set(state, owner)
  if (owner === null || !state.focused) return { ...result, state: next }

  return { ...result, state: next, actions: [...result.actions, act.focus(owner)] }
}


const groups = presence<TreeSnapshot>({
  part: GROUP,
  open: { get: (state) => state.expanded },
  shown: treeShape.shown,
  closing: treeShape.closing,
  controlled: { get: (state) => treeShape.expanded.controlled(state) },
  animates: isBranch,
  reveal: revealed,
})

const animating = groups(steps)

const sheltering = listening<TreeSnapshot>(animating.listens ?? [], (state, input) => {
  const result = animating(state, input)
  if (!result || input.is(lifecycle.connect)) return result

  return sheltered(result)
})

export const treeWidget = defineWidget({
  state: treeShape,

  step: [sheltering],

  output: {
    root: treeShape.part(
      (state) => [state.options.selection, state.options.disabled] as const,
      ([mode, disabled]) => ({ role: 'tree', 'aria-disabled': disabled || undefined, 'aria-multiselectable': mode === 'multiple' || undefined }),
    ),
    item: itemPart,
    [LABEL]: labelPart,
    [TRIGGER]: triggerPart,
    [GROUP]: groupPart,
  },

  invariants: { activeVisible, typedExpires },
})
