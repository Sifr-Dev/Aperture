import { dataset, expect, expectNoAxeViolations, expectedEntries, test } from './support'

test.describe('project detail', () => {
  test('opens from the index and renders the entry', async ({ page }) => {
    await page.goto('/')
    await page.locator('[data-entry="phantom"]').click()

    await expect(page).toHaveURL(/\/projects\/phantom$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Phantom' })).toBeVisible()
    await expect(page.locator('.detail__role')).toContainText(
      'Native graphics and application framework'
    )
    await expect(page.locator('.detail__meta')).toContainText('NEG-001')
    await expect(page.locator('.detail__meta')).toContainText('Systems')
    await expect(page.getByRole('img', { name: /study plate for Phantom/ })).toBeVisible()
    await expect(page.locator('.facts')).toContainText('Zig')
    await expect(page).toHaveTitle(/Phantom — Aperture/)
  })

  test('server-renders a deep link with structured content', async ({ page, request }) => {
    const response = await request.get('/projects/aether')
    expect(response.status()).toBe(200)
    const html = await response.text()
    expect(html).toContain('Aether')
    expect(html).toContain('post-quantum')
    expect(html).toContain('application/ld+json')

    await page.goto('/projects/aether')
    await expect(page.getByRole('heading', { level: 1, name: 'Aether' })).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: 'Description' })).toHaveClass(
      /sr-only/
    )
    await expect(page.locator('.detail__note')).toContainText('Not audited')
  })

  test('previous and next links move through the reference order', async ({ page }) => {
    await page.goto('/projects/phantom')
    await expect(page.getByRole('link', { name: /Next.*Janus/ })).toBeVisible()
    await expect(page.locator('.pager a[rel="prev"]')).toHaveCount(0)

    await page.getByRole('link', { name: /Next.*Janus/ }).click()
    await expect(page).toHaveURL(/\/projects\/janus$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Janus' })).toBeVisible()
    await expect(page.getByRole('link', { name: /Previous.*Phantom/ })).toBeVisible()
  })

  test('back link returns to the unfiltered index', async ({ page }) => {
    await page.goto('/projects/nocturne')
    const back = page.getByRole('link', { name: 'Back to the index' })
    await expect(back).toBeVisible()
    await expect(back).toHaveAttribute('href', '/')
    await back.click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.locator('ol[aria-label="Catalogue entries"] > li')).toHaveCount(
      dataset.length
    )
  })

  test('back link preserves active filters through the from parameter', async ({ page }) => {
    await page.goto('/?discipline=data')
    await page.locator('.entry__link').first().click()
    await expect(page).toHaveURL(/from=discipline(%3D|=)data/)

    const back = page.getByRole('link', { name: 'Back to filtered index' })
    await expect(back).toBeVisible()
    await back.click()

    await expect(page).toHaveURL(/[?&]discipline=data\b/)
    await expect(page.getByRole('checkbox', { name: /Data/ })).toBeChecked()
    await expect(page.locator('ol[aria-label="Catalogue entries"] > li')).toHaveCount(
      expectedEntries({ disciplines: ['data'] }).length
    )
  })

  test('detail page has no automated accessibility violations', async ({ page }) => {
    await page.goto('/projects/phantom')
    await expectNoAxeViolations(page, '/projects/phantom')
  })
})

test.describe('not found', () => {
  test('unknown project slug returns HTTP 404 and a useful error page', async ({ page }) => {
    const response = await page.goto('/projects/not-a-real-entry')
    expect(response?.status()).toBe(404)

    await expect(
      page.getByRole('heading', { level: 1, name: 'Outside the index.' })
    ).toBeVisible()
    await expect(page.locator('.error-code')).toContainText('404')
    await expect(page.getByRole('link', { name: 'Return to the index' })).toBeVisible()

    await page.getByRole('link', { name: 'Return to the index' }).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Aperture' })).toBeVisible()
  })

  test('unknown route returns HTTP 404', async ({ page }) => {
    const response = await page.goto('/a-route-that-does-not-exist')
    expect(response?.status()).toBe(404)
    await expect(page.locator('.error-code')).toContainText('404')
  })

  test('404 page has no automated accessibility violations', async ({ page }) => {
    await page.goto('/projects/not-a-real-entry')
    await expectNoAxeViolations(page, '404')
  })
})
