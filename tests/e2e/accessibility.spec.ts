import { expect, test, expectNoAxeViolations } from './support'

test.describe('accessibility', () => {
  test('page exposes landmarks, language and a single h1', async ({ page }) => {
    await page.goto('/')

    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page.getByRole('main')).toBeVisible()
    await expect(page.getByRole('contentinfo')).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
  })

  test('form controls have accessible names and the result count is announced', async ({
    page
  }) => {
    await page.goto('/')

    await expect(page.getByLabel('Search entries')).toHaveAttribute('type', 'search')
    await expect(page.getByRole('search')).toBeVisible()
    await expect(page.getByLabel('Sort')).toBeVisible()
    await expect(page.getByRole('checkbox', { name: /^Systems/ })).toBeVisible()
    await expect(
      page.getByRole('group', { name: 'Discipline' }).getByRole('checkbox', { name: /^Research/ })
    ).toBeVisible()
    await expect(
      page.getByRole('group', { name: 'Status' }).getByRole('checkbox', { name: /^Research/ })
    ).toBeVisible()

    const liveRegion = page.locator('#results-live')
    await expect(liveRegion).toHaveAttribute('role', 'status')
    await expect(liveRegion).toHaveAttribute('aria-live', 'polite')
    await expect(page.getByRole('heading', { level: 2, name: /entries/ })).toBeVisible()
  })

  test('method page has no automated accessibility violations', async ({ page }) => {
    await page.goto('/method')
    await expect(
      page.getByRole('heading', { level: 1, name: /What this index is/ })
    ).toBeVisible()
    await expectNoAxeViolations(page, '/method')
  })

  test('reduced motion removes transition duration', async ({ page }) => {
    await page.goto('/')
    const entry = page.locator('.entry').first()

    const normal = await entry.evaluate((element) =>
      Number.parseFloat(getComputedStyle(element).transitionDuration)
    )
    expect(normal).toBeGreaterThan(0.05)

    await page.emulateMedia({ reducedMotion: 'reduce' })
    const reduced = await entry.evaluate((element) =>
      Number.parseFloat(getComputedStyle(element).transitionDuration)
    )
    expect(reduced).toBeLessThan(0.001)
  })

  test('detail page exposes an accessible image and definition list', async ({ page }) => {
    await page.goto('/projects/nocturne')
    await expect(page.getByRole('img', { name: /study plate for Nocturne/ })).toBeVisible()
    await expect(page.locator('.facts')).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Adjacent catalogue entries' })).toBeVisible()
  })

  test('zoom to 200% keeps the page usable without horizontal scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 640, height: 900 })
    await page.goto('/')
    const metrics = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      viewport: window.innerWidth
    }))
    expect(metrics.scroll).toBeLessThanOrEqual(metrics.viewport + 1)
    await expect(page.getByRole('button', { name: 'Search' })).toBeVisible()
    await expect(page.getByLabel('Search entries')).toBeVisible()
  })
})
