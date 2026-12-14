import { census } from './probes/census.ts'
import { renders } from './probes/renders.ts'
import { recorder } from './probes/recorder.ts'
import { flushSync } from 'react-dom'
import { createRoot, type Root } from 'react-dom/client'
import type { ReactNode } from 'react'
import { scenarios } from './registry.ts'
import { twinOf } from './twin.ts'
import '@vega-ui/theme-core'

const [name, variant = 'vega', countText = '1'] = decodeURIComponent(location.hash.slice(1)).split('/')
const count = Number(countText)
const scenario = scenarios[name]
const host = document.getElementById('root')!

const nextFrame = () => new Promise<number>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(performance.now()))))

const settle = (startedAt: number) => {
  document.body.getBoundingClientRect()
  return performance.now() - startedAt
}

const stageTwin = () => {
  const stage = document.createElement('div')
  document.body.append(stage)
  const stageRoot = createRoot(stage)
  flushSync(() => stageRoot.render(scenario.vega(count)))
  const twin = [...stage.childNodes].map((node, index) => twinOf(node, index))
  stageRoot.unmount()
  stage.remove()
  return twin
}

const contentOf = (): ReactNode => {
  if (variant === 'native') return scenario.native?.(count) ?? null
  if (variant === 'twin') return stageTwin()
  return scenario.vega(count)
}

let root: Root | null = null

const perf = {
  async mount() {
    const content = contentOf()
    await nextFrame()
    const startedAt = performance.now()
    const mounted = createRoot(host)
    flushSync(() => mounted.render(content))
    root = mounted
    const duration = settle(startedAt)
    await nextFrame()
    return duration
  },
  async unmount() {
    const startedAt = performance.now()
    root?.unmount()
    root = null
    const duration = settle(startedAt)
    await nextFrame()
    return duration
  },
  async idle(ms = 300) {
    await new Promise((resolve) => setTimeout(resolve, ms))
    await nextFrame()
  },
  census,
  renders,
  recorder,
  exists: Boolean(scenario) && (variant !== 'native' || Boolean(scenario.native)),
  names: Object.keys(scenarios),
}

Object.assign(window, { perf })

if (perf.exists && !location.search.includes('manual')) await perf.mount()
document.title = 'ready'
