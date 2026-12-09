// Node's built-in TypeScript stripping; no runtime loader dependency.
import { registerHooks } from 'node:module'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('.') && context.parentURL) {
      const url = new URL(specifier, context.parentURL)
      // "mediaManifest.generated" is an extensionless TypeScript import despite its dotted name.
      if (!/\.(?:[cm]?[jt]sx?|json|webp)$/i.test(url.pathname)) {
        for (const suffix of ['.ts', '/index.ts']) {
          const candidate = new URL(url.href + suffix)
          if (existsSync(fileURLToPath(candidate))) return next(candidate.href, context)
        }
      }
    }
    return next(specifier, context)
  },
  load(url, context, next) {
    if (url.endsWith('.webp')) return { format: 'module', source: `export default ${JSON.stringify(url)}`, shortCircuit: true }
    return next(url, context)
  },
})
