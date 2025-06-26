import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync(new URL('../../shared/design-tokens.css', import.meta.url), 'utf8')

function token(name: string): string {
  const match = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))
  if (!match) throw new Error(`token --${name} not found`)
  return match[1]!
}

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((offset) => {
    const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!
}

function contrast(foreground: string, background: string): number {
  const a = luminance(foreground)
  const b = luminance(background)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

describe('design token contrast', () => {
  const ink = token('ink')
  const inkRaise = token('ink-raise')
  const inkPanel = token('ink-panel')
  const paper = token('paper')
  const paperSoft = token('paper-soft')
  const paperDim = token('paper-dim')
  const paperFaint = token('paper-faint')
  const accent = token('accent')
  const accentInk = token('accent-ink')
  const focus = token('focus')

  const textPairs: Array<[string, string, string]> = [
    ['paper on ink', paper, ink],
    ['paper-soft on ink', paperSoft, ink],
    ['paper-dim on ink', paperDim, ink],
    ['paper-faint on ink', paperFaint, ink],
    ['accent-ink on ink', accentInk, ink],
    ['paper-soft on raised panel', paperSoft, inkRaise],
    ['accent-ink on raised panel', accentInk, inkRaise],
    ['paper on inset panel', paper, inkPanel],
    ['ink on paper (selected chip)', ink, paper],
    ['ink on paper-soft (chip hover)', ink, paperSoft]
  ]

  it.each(textPairs)('%s meets WCAG AA for normal text', (_label, foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5)
  })

  it('keeps the raw accent for graphics while documenting it is not body text', () => {
    const ratio = contrast(accent, ink)
    expect(ratio).toBeGreaterThanOrEqual(3)
    expect(ratio).toBeLessThan(4.5)
  })

  it('keeps the focus indicator above the non-text minimum', () => {
    expect(contrast(focus, ink)).toBeGreaterThanOrEqual(3)
    expect(contrast(focus, inkPanel)).toBeGreaterThanOrEqual(3)
    expect(contrast(focus, inkRaise)).toBeGreaterThanOrEqual(3)
  })
})
