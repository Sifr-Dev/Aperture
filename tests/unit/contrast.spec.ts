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

describe('design tokens', () => {
  const expected: Record<string, string> = {
    ink: '#020307',
    'ink-raise': '#070b0d',
    'ink-panel': '#101719',
    'ink-inset': '#1d2625',
    paper: '#e8ede9',
    'paper-soft': '#c5d1d2',
    'paper-dim': '#8b948a',
    'paper-faint': '#576c6a',
    accent: '#f93a7a',
    'accent-ink': '#f93a7a',
    'accent-deep': '#b0123f',
    focus: '#f93a7a'
  }

  it.each(Object.entries(expected))('uses the v6 value for --%s', (name, value) => {
    expect(token(name)).toBe(value)
  })
})

describe('design token contrast', () => {
  const ink = token('ink')
  const inkRaise = token('ink-raise')
  const inkPanel = token('ink-panel')
  const inkInset = token('ink-inset')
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
    ['accent on ink', accent, ink],
    ['accent-ink on ink', accentInk, ink],
    ['paper-soft on raised panel', paperSoft, inkRaise],
    ['paper-dim on raised panel', paperDim, inkRaise],
    ['accent on raised panel', accent, inkRaise],
    ['paper on inset panel', paper, inkPanel],
    ['ink on paper (selected chip)', ink, paper],
    ['ink on paper-soft (chip hover)', ink, paperSoft],
    ['ink-inset on paper (selected chip count)', inkInset, paper]
  ]

  it.each(textPairs)('%s meets WCAG AA for normal text', (_label, foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5)
  })

  it('reserves mist for disabled states and non-text boundaries', () => {
    expect(contrast(paperFaint, ink)).toBeGreaterThanOrEqual(3)
    expect(contrast(paperFaint, inkRaise)).toBeGreaterThanOrEqual(3)
    expect(contrast(paperFaint, inkPanel)).toBeGreaterThanOrEqual(3)
  })

  it('keeps the eye accent above the non-text minimum', () => {
    expect(contrast(accent, ink)).toBeGreaterThanOrEqual(3)
    expect(contrast(accent, inkPanel)).toBeGreaterThanOrEqual(3)
    expect(contrast(accent, inkRaise)).toBeGreaterThanOrEqual(3)
  })

  it('keeps the focus indicator above the non-text minimum', () => {
    expect(contrast(focus, ink)).toBeGreaterThanOrEqual(3)
    expect(contrast(focus, inkPanel)).toBeGreaterThanOrEqual(3)
    expect(contrast(focus, inkRaise)).toBeGreaterThanOrEqual(3)
  })
})
