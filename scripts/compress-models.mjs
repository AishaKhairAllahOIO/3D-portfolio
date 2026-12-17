#!/usr/bin/env node
// Compresses every GLB in public/models with Draco geometry compression.
//
// Conservative on purpose: joining meshes, merging materials (palettes) or
// simplifying geometry would rename/merge the materials and nodes that
// src/presentation/scene/items/Models.tsx targets by name (fabric recolouring,
// the lamp shade emissive rewrite). Here we only compress geometry payloads —
// names, materials and textures come out the other side untouched.
//
// Full-fat originals stay in models-original/ (gitignored) as the rollback.
import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readdirSync, statSync, renameSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const cli = join('node_modules', '@gltf-transform', 'cli', 'bin', 'cli.js')
const dir = 'public/models'
const files = readdirSync(dir).filter((f) => f.endsWith('.glb'))
if (files.length === 0) {
  console.error('No .glb files found under public/models — nothing to do.')
  process.exit(1)
}

const staging = mkdtempSync(join(tmpdir(), 'cozy-models-'))
const mb = (n) => `${(n / 1_048_576).toFixed(2)}MB`
let before = 0
let after = 0

for (const name of files) {
  const input = join(dir, name)
  const staged = join(staging, name)
  before += statSync(input).size
  const run = spawnSync(process.execPath, [
    cli,
    'optimize',
    input,
    staged,
    '--compress',
    'draco',
    '--flatten',
    'false',
    '--instance',
    'false',
    '--join',
    'false',
    '--join-meshes',
    'false',
    '--join-named',
    'false',
    '--palette',
    'false',
    '--simplify',
    'false',
    '--texture-compress',
    'false',
  ], { stdio: 'inherit' })
  if (run.status !== 0) {
    console.error(`Failed to compress ${name}; original left untouched.`)
    process.exit(run.status ?? 1)
  }
  after += statSync(staged).size
}

// only swap files in once every model compressed cleanly
mkdirSync('models-original', { recursive: true })
for (const name of files) {
  // keep the very first backup: models-original/ may already hold the full-fat files
  const backup = join('models-original', name)
  if (!statSync(backup, { throwIfNoEntry: false })) cpSync(join(dir, name), backup)
  renameSync(join(staging, name), join(dir, name))
  console.log(`${name}: ${mb(statSync(backup).size)} → ${mb(statSync(join(dir, name)).size)}`)
}
console.log(`Total: ${mb(before)} → ${mb(after)}`)
