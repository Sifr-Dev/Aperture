import { expect, test } from './support'

/**
 * Reduced motion is set on the browser context before the first navigation, so
 * the assertions cover the initial paint rather than a live media-query swap.
 */
test.use({ reducedMotion: 'reduce' })

interface MovingElement {
  tag: string
  className: string
  transition: number
  animation: number
}

async function movingElements(page: import('@playwright/test').Page): Promise<MovingElement[]> {
  return page.evaluate(() => {
    const offenders: MovingElement[] = []
    for (const element of document.querySelectorAll<HTMLElement>('body *')) {
      const style = getComputedStyle(element)
      const transition = Math.max(
        0,
        ...style.transitionDuration.split(',').map((value) => Number.parseFloat(value) || 0)
      )
      const animation = Math.max(
        0,
        ...style.animationDuration.split(',').map((value) => Number.parseFloat(value) || 0)
      )
      if (transition > 0.001 || animation > 0.001) {
        offenders.push({
          tag: element.tagName,
          className: String(element.className),
          transition,
          animation
        })
      }
    }
    return offenders.slice(0, 10)
  })
}

test.describe('reduced motion', () => {
  test('the preference is active before first paint and disables transitions', async ({ page }) => {
    await page.goto('/')

    expect(
      await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
    ).toBe(true)

    expect(await movingElements(page)).toEqual([])
    expect(
      await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)
    ).toBe('auto')

    // The controls that carry the decorative entrance still exist; only motion is removed.
    await expect(page.getByRole('heading', { level: 1, name: 'Aperture' })).toBeVisible()
    await expect(page.locator('.entry').first()).toBeVisible()
  })

  test('skip link and client-side navigation work without motion', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Tab')

    const skip = page.getByRole('link', { name: 'Skip to content' })
    await expect(skip).toBeFocused()
    await expect
      .poll(() => skip.evaluate((element) => getComputedStyle(element).transform))
      .toBe('matrix(1, 0, 0, 1, 0, 0)')

    await page.keyboard.press('Enter')
    await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe('main')

    await page.goto('/?q=phantom')
    await page.locator('.entry__link[data-entry="phantom"]').click()
    await expect(page).toHaveURL(/\/projects\/phantom(\?|$)/)
    await expect(page.getByRole('heading', { level: 1, name: 'Phantom' })).toBeFocused()
  })

  test('detail page and 404 page have no animated elements', async ({ page }) => {
    await page.goto('/projects/janus')
    await expect(page.getByRole('heading', { level: 1, name: 'Janus' })).toBeVisible()
    expect(await movingElements(page)).toEqual([])

    await page.goto('/projects/not-a-real-entry')
    await expect(page.getByRole('heading', { level: 1, name: 'Outside the index.' })).toBeVisible()
    expect(await movingElements(page)).toEqual([])
  })
})
