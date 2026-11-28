#!/usr/bin/env node
/**
 * Ensures a current SSR build exists before Playwright starts its web server.
 *
 * A build is produced when `.output/server/index.mjs` is missing *or* when any
 * tracked source file is newer than it. Reusing a stale build silently tests
 * old code, which is worse than the extra build time.
 */
import { existsSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { spawnSync } from 'node:child_process'

const output = '.output/server/index.mjs'
const roots = ['app', 'server', 'shared', 'public']
const files = ['nuxt.config.ts', 'package.json', 'tsconfig.json']

function newestMtime(directory) {
  let newest = 0
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) {
      newest = Math.max(newest, newestMtime(path))
    } else if (entry.isFile()) {
      newest = Math.max(newest, statSync(path).mtimeMs)
    }
  }
  return newest
}

function sourceMtime() {
  let newest = 0
  for (const root of roots) {
    if (existsSync(root)) newest = Math.max(newest, newestMtime(root))
  }
  for (const file of files) {
    if (existsSync(file)) newest = Math.max(newest, statSync(file).mtimeMs)
  }
  return newest
}

function buildIsCurrent() {
  if (!existsSync(output)) return false
  return statSync(output).mtimeMs >= sourceMtime()
}

if (buildIsCurrent()) {
  console.log('[aperture] production build is current')
  process.exit(0)
}

console.log(
  existsSync(output)
    ? '[aperture] source is newer than the build — rebuilding'
    : '[aperture] no production build found — running nuxt build'
)

const result = spawnSync('node', ['node_modules/nuxt/bin/nuxt.mjs', 'build'], {
  stdio: 'inherit',
  env: process.env
})

if (result.status !== 0) {
  console.error('[aperture] build failed; E2E requires a production build')
  process.exit(result.status ?? 1)
}

if (!existsSync(output)) {
  console.error('[aperture] build finished but .output/server/index.mjs is missing')
  process.exit(1)
}

console.log(`[aperture] built ${relative(process.cwd(), output)}`)
