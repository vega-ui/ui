import { describe, expect, it } from 'vitest'
import { collection, hierarchy, source, tree } from '../collection'
import { Fruit, fruits } from './fixtures/listbox'

const items = source({ key: (fruit: Fruit) => fruit.id, disabled: (fruit) => fruit.disabled ?? false, label: (fruit) => fruit.label })
const fruitCollection = items.of(fruits)

interface Node {
  readonly id: string
  readonly parent: string | null
}

const nodes: readonly Node[] = [
  { id: 'src', parent: null },
  { id: 'components', parent: 'src' },
  { id: 'button', parent: 'components' },
  { id: 'index', parent: 'src' },
  { id: 'readme', parent: null },
]

const nodeItems = source({ key: (node: Node) => node.id })
const nodeTree = hierarchy({ key: (node: Node) => node.id, parent: (node) => node.parent })

describe('Critical User Paths', () => {
  it('walks over disabled items and stops at the edges', () => {
    expect(collection.next(fruitCollection, 'banana')).toBe('date')
    expect(collection.previous(fruitCollection, 'date')).toBe('banana')
    expect(collection.next(fruitCollection, 'fig')).toBeNull()
    expect(collection.next(fruitCollection, null)).toBe('apple')
  })

  it('leaves disabled items out of a range', () => {
    expect(collection.between(fruitCollection, 'fig', 'apple')).toEqual(['apple', 'banana', 'date', 'fig'])
  })

  it('finds the next label after the active one and wraps around', () => {
    expect(collection.findByLabel(fruitCollection, 'f', 'fig')).toBe('fig')
    expect(collection.findByLabel(fruitCollection, 'a', 'fig')).toBe('apple')
    expect(collection.findByLabel(fruitCollection, 'c', null)).toBeNull()
  })

  it('gives every node its parent, level, position and siblings', () => {
    const built = nodeTree.of(nodes)

    expect(tree.parentOf(built, 'button')).toBe('components')
    expect(tree.parentOf(built, 'src')).toBeNull()
    expect(tree.levelOf(built, 'button')).toBe(3)
    expect(tree.siblingsOf(built, 'index')).toEqual(['components', 'index'])
    expect(tree.positionOf(built, 'index')).toBe(2)
    expect(tree.levelOf(built, 'missing')).toBeUndefined()
    expect(tree.childrenOf(built, null)).toEqual(['src', 'readme'])
    expect(tree.ancestorsOf(built, 'button')).toEqual(['components', 'src'])
  })

  it('keeps only the nodes whose ancestors are all expanded', () => {
    const all = nodeItems.of(nodes)
    const built = nodeTree.of(nodes)

    expect(tree.visibleOf(all, built, []).order).toEqual(['src', 'readme'])
    expect(tree.visibleOf(all, built, ['src']).order).toEqual(['src', 'components', 'index', 'readme'])
    expect(tree.visibleOf(all, built, ['components']).order).toEqual(['src', 'readme'])
    expect(tree.visibleOf(all, built, ['src', 'components']).index.get('readme')).toBe(4)
  })
})

describe('Performance', () => {
  it('reuses the collection built for the same items array', () => {
    expect(items.of(fruits)).toBe(fruitCollection)
    expect(items.of([...fruits])).not.toBe(fruitCollection)
  })

  it('reuses the visible nodes for the same expanded array', () => {
    const expanded = ['src']
    const all = nodeItems.of(nodes)

    expect(tree.visibleOf(all, nodeTree.of(nodes), expanded)).toBe(tree.visibleOf(all, nodeTree.of(nodes), expanded))
  })
})
