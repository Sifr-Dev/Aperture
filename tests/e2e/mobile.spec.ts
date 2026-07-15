import { expectedEntries, expect, test } from './support'

/**
 * Runs only in the `mobile-chromium` project (the desktop project ignores this
 * file). The viewport is pinned to 390x844 — narrower than the Pixel 7 profile —
 * so the assertions describe a real phone layout rather than a scaled desktop.
 */
const PHONE = { width: 390, height: 844 }

async function scrollMetrics(page: import('@playwright/test').Page) {
  return page.evaluate(() => ({
    documentWidth: document.documentElement.scrollWidth,
    viewportWidth: window.innerWidth,
    bodyWidth: document.body.scrollWidth
  }))
}

test.describe('mobile layout', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(PHONE)
  })

  test('index stacks into one column with no horizontal overflow', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1, name: 'Aperture' })).toBeVisible()

    const metrics = await scrollMetrics(page)
    expect(metrics.documentWidth).toBeLessThanOrEqual(metrics.viewportWidth + 1)
    expect(metrics.bodyWidth).toBeLessThanOrEqual(metrics.viewportWidth + 1)

    const columns = await page.locator('.entry').first().evaluate((element) =>
      getComputedStyle(element)
        .gridTemplateColumns.split(' ')
        .filter((track) => track.length > 0)
    )
    expect(columns).toHaveLength(1)

    // The search field and the sort control are full width at this breakpoint.
    const search = await page.getByLabel('Search entries').boundingBox()
    expect(search!.width).toBeGreaterThan(PHONE.width * 0.8)
    const sort = await page.getByLabel('Sort').boundingBox()
    expect(sort!.width).toBeGreaterThan(PHONE.width * 0.8)
  })

  test('every visible interactive target is at least 24px tall and wide', async ({ page }) => {
    await page.goto('/')

    const small = await page.evaluate(() => {
      const undersized: Array<{ tag: string; label: string; width: number; height: number }> = []
      const candidates = document.querySelectorAll<HTMLElement>(
        'a[href], button, input:not([type="hidden"]), select'
      )
      for (const element of candidates) {
        const style = getComputedStyle(element)
        if (style.display === 'none' || style.visibility === 'hidden') continue
        const rect = element.getBoundingClientRect()
        if (rect.width === 0 && rect.height === 0) continue
        if (rect.width < 24 || rect.height < 24) {
          undersized.push({
            tag: element.tagName,
            label: (
              element.getAttribute('aria-label') ??
              element.textContent ??
              ''
            )
              .trim()
              .slice(0, 40),
            width: Math.round(rect.width),
            height: Math.round(rect.height)
          })
        }
      }
      return undersized
    })

    expect(small, 'WCAG 2.2 target size (minimum) is 24x24 CSS px').toEqual([])
  })

  test('search and filters work by touch and stay deep-linkable', async ({ page }) => {
    await page.goto('/')

    await page.getByLabel('Search entries').fill('flac')
    await expect(page).toHaveURL(/[?&]q=flac\b/)
    await expect(page.locator('ol[aria-label="Catalogue entries"] > li')).toHaveCount(1)

    const interfaceFacet = page.getByRole('checkbox', { name: /^Interface/ })
    await interfaceFacet.tap()
    await expect(interfaceFacet).toBeChecked()
    await expect(page).toHaveURL(/discipline=interface/)

    await page.goBack()
    await expect(page).toHaveURL(/[?&]q=flac\b/)
    await expect(interfaceFacet).not.toBeChecked()
    await expect(page.locator('ol[aria-label="Catalogue entries"] > li')).toHaveCount(1)

    await page.goto('/?discipline=data')
    await expect(page.locator('ol[aria-label="Catalogue entries"] > li')).toHaveCount(
      expectedEntries({ disciplines: ['data'] }).length
    )
    expect((await scrollMetrics(page)).documentWidth).toBeLessThanOrEqual(PHONE.width + 1)
  })

  test('detail stacks the fact sheet and pager, and 404 stays in the viewport', async ({
    page
  }) => {
    await page.goto('/projects/janus')
    await expect(page.getByRole('heading', { level: 1, name: 'Janus' })).toBeVisible()

    const prose = await page.locator('.detail__body > section').boundingBox()
    const aside = await page.locator('.aside').boundingBox()
    expect(aside!.y).toBeGreaterThanOrEqual(prose!.y + prose!.height - 1)

    const links = page.locator('.pager__link')
    await expect(links).toHaveCount(2)
    const first = await links.nth(0).boundingBox()
    const second = await links.nth(1).boundingBox()
    expect(second!.y).toBeGreaterThanOrEqual(first!.y + first!.height - 1)

    const plate = await page.locator('.plate').boundingBox()
    expect(plate!.width).toBeLessThanOrEqual(PHONE.width)

    const detailMetrics = await scrollMetrics(page)
    expect(detailMetrics.documentWidth).toBeLessThanOrEqual(PHONE.width + 1)

    const response = await page.goto('/projects/not-a-real-entry')
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1, name: 'Outside the index.' })).toBeVisible()
    expect((await scrollMetrics(page)).documentWidth).toBeLessThanOrEqual(PHONE.width + 1)

    // Landscape phones must not introduce a horizontal scroller either.
    await page.setViewportSize({ width: 844, height: 390 })
    await page.goto('/')
    const landscape = await scrollMetrics(page)
    expect(landscape.documentWidth).toBeLessThanOrEqual(844 + 1)
    await expect(page.getByLabel('Search entries')).toBeVisible()
  })
})
