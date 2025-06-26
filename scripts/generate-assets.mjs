#!/usr/bin/env node
/**
 * Generates the only raster asset in the project: a deterministic silver grain
 * tile used at 3.5% opacity. No stock photography, no network fetch.
 *
 * Run with `bun run generate:assets`; outputs are committed so CI does not need
 * to regenerate them.
 */
import { mkdirSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const SIZE = 128
const OUT = fileURLToPath(new URL('../public/textures/', import.meta.url))

let state = 0x9e3779b9
function random() {
  state ^= state << 13
  state ^= state >>> 17
  state ^= state << 5
  return (state >>> 0) / 0xffffffff
}

const pixels = Buffer.alloc(SIZE * SIZE)
for (let index = 0; index < pixels.length; index += 1) {
  const value = 108 + Math.round(random() * 26)
  pixels[index] = Math.min(255, Math.max(0, value))
}

mkdirSync(OUT, { recursive: true })

const source = sharp(pixels, { raw: { width: SIZE, height: SIZE, channels: 1 } })

await source.clone().png({ compressionLevel: 9, palette: true, colours: 32 }).toFile(`${OUT}/grain.png`)
await source.clone().webp({ quality: 62, effort: 6 }).toFile(`${OUT}/grain.webp`)
await source.clone().avif({ quality: 42, effort: 7 }).toFile(`${OUT}/grain.avif`)

for (const name of ['grain.png', 'grain.webp', 'grain.avif']) {
  const file = `${OUT}/${name}`
  console.log(`${name}: ${statSync(file).size} bytes`)
}
