import { lifecycle } from '../input'
import * as browser from '../input/browser'
import { Field, Reader } from '../state'
import { Action, keep, KeyOfState, listening, Result, runSteps, Step } from '../step'
import * as act from '../step/act'
import { PartOfState } from '../state/shape'

type Shown<Key> = readonly (Key | undefined)[]

export interface Revealed<State, Key> {
  readonly keys: Shown<Key>
  readonly state: State
}

export interface PresenceOptions<State, Key, PartName extends string> {
  readonly part: PartName
  readonly open: Reader<State, Shown<Key>>
  readonly shown: Field<State, Shown<Key> | null>
  readonly closing: Field<State, Shown<Key>>
  readonly controlled: Reader<State, boolean>
  readonly animates?: (state: State, key: Key) => boolean
  readonly reveal?: (state: State, key: Key | undefined) => Revealed<State, Key> | undefined
}

export const presence = <State, Key = KeyOfState<State>, PartName extends string = PartOfState<State>>(options: PresenceOptions<State, Key, PartName>) => {
  const { part, open, shown, closing, controlled, animates = () => true, reveal } = options

  const shownOf = (state: State, fallback: State) => shown.get(state) ?? open.get(fallback)
  const animatesKey = (state: State, key: Key | undefined) => key === undefined || animates(state, key)
  const height = (open: boolean, key: Key | undefined): Action<Key, PartName> => (key === undefined ? act.animateHeight(part, open) : act.animateHeight(part, open, key))
  const settle = (key: Key | undefined): Action<Key, PartName> => (key === undefined ? act.awaitAnimations(part) : act.awaitAnimations(part, key))

  const animated = (previous: State, result: Result<State, Key, PartName>): Result<State, Key, PartName> => {
    const { state } = result
    const wanted = open.get(state)
    const painted = shownOf(state, previous)
    if (painted === wanted) return result

    const opened = wanted.filter((key) => !painted.includes(key) && animatesKey(state, key))
    const closed = painted.filter((key) => !wanted.includes(key) && animatesKey(state, key))
    const kept = closing.get(state).filter((key) => !opened.includes(key))
    const next = closing.set(shown.set(state, wanted), [...kept, ...closed])
    const actions = [
      ...opened.map((key) => height(true, key)),
      ...closed.flatMap((key) => [height(false, key), settle(key)]),
    ]

    return { ...result, state: next, actions: [...result.actions, ...actions] }
  }

  const revealing = (state: State, key: Key | undefined): Result<State, Key, PartName> | undefined => {
    const revealed = reveal?.(state, key)
    if (!revealed) return undefined

    const painted = shownOf(state, state)
    const added = revealed.keys.filter((node) => !painted.includes(node))
    const reopened = closing.get(state).filter((node) => revealed.keys.includes(node))
    const visible = shown.set(revealed.state, [...painted, ...added])
    const next = closing.set(visible, closing.get(state).filter((node) => !revealed.keys.includes(node)))

    return keep(next, reopened.map((node) => height(true, node)))
  }

  return (steps: readonly Step<State, Key, PartName>[]): Step<State, Key, PartName> => {
    const listens = [...steps.flatMap((step) => step.listens ?? []), lifecycle.connect, lifecycle.options, browser.animationEnd]

    return listening<State, Key, PartName>(reveal ? [...listens, browser.reveal] : listens, (state, input) => {
      if (input.is(browser.animationEnd)) {
        if (input.part !== part) return runSteps(steps, state, input)

        return keep(closing.set(state, closing.get(state).filter((key) => key !== input.key)))
      }

      if (input.is(browser.reveal) && input.part === part) return revealing(state, input.key)

      const following = input.is(lifecycle.connect) || input.is(lifecycle.options)
      const result = runSteps(steps, state, input) ?? (following ? keep(state) : undefined)
      if (!result) return undefined

      if (input.is(lifecycle.connect)) {
        const synced = shown.set(result.state, open.get(result.state))
        return { ...result, state: closing.set(synced, []) }
      }

      if (controlled.get(result.state) && !following) return result

      return animated(state, result)
    })
  }
}
