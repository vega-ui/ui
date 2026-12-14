import type { Scenarios } from './scenario.ts'

const modules = import.meta.glob<{ scenarios: Scenarios }>('./scenarios/*.tsx', { eager: true })

export const scenarios: Scenarios = Object.assign({}, ...Object.values(modules).map((module) => module.scenarios))
