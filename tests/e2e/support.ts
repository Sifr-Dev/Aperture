import AxeBuilder from '@axe-core/playwright'
import { expect, test as base, type Locator, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'

/**
 * Every test that navigates must wait for the client bundle to hydrate before
 * it types or clicks. Without this, input events race the hydration pass and
 * disappear into the inert SSR markup. The app marks `<html data-hydrated>` in
 * `app/plugins/focus.client.ts` once Vue has mounted.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    const navigate = page.goto.bind(page)
    page.goto = (async (url, options) => {
      const response = await navigate(url, options)
      await page
        .locator('html[data-hydrated="true"]')
        .waitFor({ state: 'attached', timeout: 20_000 })
      return response
    }) as typeof page.goto
    await use(page)
  }
})

export { expect }

export interface DatasetEntry {
  slug: string
  name: string
  reference: string
  role: string
  year: number
  status: 'active' | 'research' | 'archived'
  disciplines: string[]
  stack: string[]
  summary: string
  description: string[]
}

const raw = JSON.parse(
  readFileSync(new URL('../../server/data/projects.json', import.meta.url), 'utf8')
) as { updated: string; projects: DatasetEntry[] }

export const dataset = raw.projects

export function expectedEntries(options: {
  q?: string
  disciplines?: string[]
  statuses?: string[]
}): DatasetEntry[] {
  const tokens = (options.q ?? '').toLowerCase().split(/\s+/).filter(Boolean)
  return dataset.filter((entry) => {
    const haystack = [
      entry.name,
      entry.reference,
      entry.role,
      entry.summary,
      entry.description.join(' '),
      entry.stack.join(' '),
      entry.disciplines.join(' '),
      entry.status,
      String(entry.year)
    ]
      .join(' ')
      .toLowerCase()
    if (!tokens.every((token) => haystack.includes(token))) return false
    if (
      options.disciplines?.length &&
      !entry.disciplines.some((discipline) => options.disciplines!.includes(discipline))
    ) {
      return false
    }
    if (options.statuses?.length && !options.statuses.includes(entry.status)) return false
    return true
  })
}

export async function expectNoAxeViolations(page: Page, label: string) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()

  const summary = results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.map((node) => node.target.join(' '))
  }))

  expect(summary, `axe violations on ${label}`).toEqual([])
}

/**
 * Tabs until the focused element matches `selector`. Used by keyboard-only
 * tests so they depend on the real tab order rather than focus() shortcuts.
 */
export async function tabUntil(page: Page, selector: string, maxTabs = 60): Promise<boolean> {
  for (let index = 0; index < maxTabs; index += 1) {
    await page.keyboard.press('Tab')
    const reached = await page.evaluate(
      (candidate) => document.activeElement?.matches(candidate) === true,
      selector
    )
    if (reached) return true
  }
  return false
}

export function isSelectorFocused(selector: string) {
  return `document.activeElement?.matches(${JSON.stringify(selector)}) === true`
}

export async function expectNoHorizontalOverflow(page: Page, locator?: Locator) {
  const overflow = await (locator ?? page.locator('body')).evaluate((element) => ({
    scroll: element.scrollWidth,
    client: element.clientWidth
  }))
  expect(overflow.scroll).toBeLessThanOrEqual(overflow.client + 1)
}
