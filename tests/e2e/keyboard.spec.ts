import { expect, test, tabUntil } from './support'

test.describe('keyboard navigation', () => {
  test('skip link is the first stop and moves focus to the main landmark', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Tab')

    const skip = page.getByRole('link', { name: 'Skip to content' })
    await expect(skip).toBeFocused()

    await expect
      .poll(() => skip.evaluate((element) => getComputedStyle(element).transform))
      .toBe('matrix(1, 0, 0, 1, 0, 0)')

    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#main$/)
    await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe('main')
  })

  test('slash focuses search and keyboard toggles a filter', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('/')
    await expect(page.getByLabel('Search entries')).toBeFocused()

    await page.keyboard.type('flac')
    await expect(page).toHaveURL(/[?&]q=flac\b/)

    const reachedFilter = await tabUntil(page, 'input[name="discipline"]', 12)
    expect(reachedFilter).toBe(true)

    await page.keyboard.press('Space')
    await expect(page).toHaveURL(/[?&]discipline=systems\b/)
    await expect(page.getByRole('checkbox', { name: /Systems/ })).toBeChecked()
  })

  test('a result can be opened with Enter and focus moves to the new heading', async ({
    page
  }) => {
    await page.goto('/?q=phantom')

    const reachedEntry = await tabUntil(page, '.entry__link[data-entry="phantom"]', 30)
    expect(reachedEntry).toBe(true)
    await page.keyboard.press('Enter')

    await expect(page).toHaveURL(/\/projects\/phantom(\?|$)/)
    await expect(page.getByRole('heading', { level: 1, name: 'Phantom' })).toBeFocused()
    await expect(page.locator('#route-announcer')).toContainText('page loaded')

    await page.keyboard.press('Shift+Tab')
    await expect(page.getByRole('link', { name: /Back to .*index/ })).toBeFocused()
    await page.keyboard.press('Enter')

    await expect(page).toHaveURL(/\/\?q=phantom$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Aperture' })).toBeFocused()
  })

  test('no focus trap: tabbing keeps moving through the document', async ({ page }) => {
    await page.goto('/')
    let previous = ''
    let repeats = 0

    for (let index = 0; index < 25; index += 1) {
      await page.keyboard.press('Tab')
      const current = await page.evaluate(() => {
        const element = document.activeElement
        if (!element) return 'none'
        return `${element.tagName}:${element.id}:${element.className}:${element.getAttribute('name') ?? ''}:${(element as HTMLInputElement).value ?? ''}:${element.getAttribute('data-entry') ?? ''}`
      })
      repeats = current === previous ? repeats + 1 : 0
      expect(repeats, `focus stayed on ${current} for three tabs`).toBeLessThan(3)
      previous = current
    }
  })

  test('focus ring is visible on interactive controls', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('/')
    await expect(page.getByLabel('Search entries')).toBeFocused()

    const ring = await page.getByLabel('Search entries').evaluate((element) => {
      const style = getComputedStyle(element)
      return {
        style: style.outlineStyle,
        width: Number.parseFloat(style.outlineWidth),
        color: style.outlineColor
      }
    })

    expect(ring.style).not.toBe('none')
    expect(ring.width).toBeGreaterThanOrEqual(2)
    expect(ring.color).not.toBe('rgba(0, 0, 0, 0)')
  })

  test('the address bar remains the source of truth after keyboard filtering', async ({
    page
  }) => {
    await page.goto('/?q=rust&status=active')
    await expect(page.getByLabel('Search entries')).toHaveValue('rust')
    await expect(page.getByRole('checkbox', { name: /Active/ })).toBeChecked()

    await page.getByLabel('Search entries').focus()
    await page.keyboard.press('End')
    await page.keyboard.type(' http')
    await expect(page).toHaveURL(/[?&]q=rust(%20|\+)http\b/)
  })
})
