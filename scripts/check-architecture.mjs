#!/usr/bin/env node
// Fails (exit 1) when a layer imports something it is not allowed to.
// Layers:  domain <- application <- infrastructure
//                          ^
//                    presentation        app wires everything together
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'

const SRC = resolve('src')

/** What each layer may import from inside `src`. */
const ALLOWED = {
  domain: ['domain'],
  application: ['domain', 'application'],
  infrastructure: ['domain', 'application', 'infrastructure'],
  presentation: ['domain', 'application', 'presentation'],
  app: ['domain', 'application', 'infrastructure', 'presentation', 'app'],
}

/** Layers that must stay free of any third-party package (pure TypeScript). */
const NO_PACKAGES = new Set(['domain', 'application', 'infrastructure'])

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    return statSync(full).isDirectory() ? walk(full) : [full]
  })

const layerOf = (file) => relative(SRC, file).split(sep)[0]
const importRe = /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)|import\s*['"]([^'"]+)['"]/g

const problems = []
for (const file of walk(SRC).filter((f) => /\.(ts|tsx)$/.test(f))) {
  const layer = layerOf(file)
  if (!(layer in ALLOWED)) continue
  const code = readFileSync(file, 'utf8')
  for (const m of code.matchAll(importRe)) {
    const spec = m[1] ?? m[2] ?? m[3]
    if (!spec) continue
    let target = null
    if (spec.startsWith('@/')) target = resolve(SRC, spec.slice(2))
    else if (spec.startsWith('.')) target = resolve(dirname(file), spec)

    if (target === null) {
      if (NO_PACKAGES.has(layer)) problems.push(`${relative('.', file)}: "${layer}" must not import package "${spec}"`)
      continue
    }
    const targetLayer = relative(SRC, target).split(sep)[0]
    if (!(targetLayer in ALLOWED)) continue
    if (!ALLOWED[layer].includes(targetLayer))
      problems.push(`${relative('.', file)}: "${layer}" must not import "${targetLayer}" (${spec})`)
  }
}

if (problems.length) {
  console.error('✗ Architecture violations:\n' + problems.map((p) => '  - ' + p).join('\n'))
  process.exit(1)
}
console.log('✓ Architecture OK: every layer imports only what it is allowed to.')
