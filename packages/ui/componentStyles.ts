import path from 'node:path'
import { Plugin, ResolvedConfig, transformWithEsbuild } from 'vite'

const LAYER = 'ui'

export const componentStyles = (source: string): Plugin[] => {
  const styles = new Map<string, string>()
  let config: ResolvedConfig

  const folderOf = (id: string) => {
    const relative = path.relative(source, id)
    if (relative.startsWith('..')) return undefined

    const [folder] = relative.split(path.sep)
    return /^[A-Z]/.test(folder) ? folder : undefined
  }

  const minify = async (css: string) => {
    const { code } = await transformWithEsbuild(css, 'style.css', { loader: 'css', minify: true, target: config.build.cssTarget || undefined })
    return code
  }

  const collect: Plugin = {
    name: 'component-styles:collect',
    transform(code, id) {
      if (id.endsWith('.module.css')) styles.set(id, code)
    },
  }

  return [collect, {
    name: 'component-styles',
    enforce: 'post',
    configResolved(resolved) {
      config = resolved
    },
    async generateBundle(_, bundle) {
      const ownCss = new Map<string, string>()
      const visited = new Set<string>()
      const visit = (fileName: string) => {
        const output = bundle[fileName]
        if (output?.type !== 'chunk' || visited.has(fileName)) return

        visited.add(fileName)
        output.imports.forEach(visit)
        for (const id of output.moduleIds) {
          const css = styles.get(id)
          const folder = folderOf(id)
          if (css === undefined || folder === undefined) continue

          ownCss.set(folder, (ownCss.get(folder) ?? '') + css)
        }
      }
      for (const output of Object.values(bundle)) {
        if (output.type === 'chunk' && output.isEntry) visit(output.fileName)
      }

      const importedFolders = new Map<string, Set<string>>()
      for (const id of this.getModuleIds()) {
        const folder = folderOf(id)
        if (folder === undefined) continue

        const imported = importedFolders.get(folder) ?? new Set()
        for (const importedId of this.getModuleInfo(id)?.importedIds ?? []) {
          const importedFolder = folderOf(importedId)
          if (importedFolder !== undefined && importedFolder !== folder) imported.add(importedFolder)
        }
        importedFolders.set(folder, imported)
      }

      const dependencies = new Map<string, readonly string[]>()
      const dependenciesOf = (folder: string, visiting: readonly string[] = []): readonly string[] => {
        const known = dependencies.get(folder)
        if (known) return known
        if (visiting.includes(folder)) throw new Error(`Style dependency cycle: ${[...visiting, folder].join(' -> ')}`)

        const found = new Set<string>()
        for (const imported of importedFolders.get(folder) ?? []) {
          if (ownCss.has(imported)) found.add(imported)
          else for (const nested of dependenciesOf(imported, [...visiting, folder])) found.add(nested)
        }
        const sorted = [...found].sort()
        dependencies.set(folder, sorted)

        return sorted
      }

      const depths = new Map<string, number>()
      const depthOf = (folder: string): number => {
        const known = depths.get(folder)
        if (known !== undefined) return known

        const levels = dependenciesOf(folder).map(depthOf)
        const depth = levels.length === 0 ? 0 : 1 + Math.max(...levels)
        depths.set(folder, depth)

        return depth
      }

      const folders = [...importedFolders.keys()].filter((folder) => ownCss.has(folder) || dependenciesOf(folder).length > 0)
      const deepest = Math.max(...folders.map(depthOf))
      const order = `@layer ${Array.from({ length: deepest + 1 }, (_, depth) => `${LAYER}.l${depth}`).join(',')};`

      for (const folder of folders) {
        const imports = dependenciesOf(folder).map((dependency) => `@import "../${dependency}/style.css";`).join('')
        const css = ownCss.get(folder)
        const block = css === undefined ? '' : `@layer ${LAYER}.l${depthOf(folder)}{${css}}`

        this.emitFile({ type: 'asset', fileName: `${folder}/style.css`, source: await minify(order + imports + block) })
      }
    },
  }]
}
