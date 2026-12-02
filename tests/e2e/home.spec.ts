import { dataset, expect, expectNoAxeViolations, expectedEntries, test } from './support'

test.describe('catalogue index', () => {
  test('server-renders the full index on first response', async ({ page, request }) => {
    const response = await page.goto('/')
    expect(response?.status()).toBe(200)

    await expect(page.getByRole('heading', { level: 1, name: 'Aperture' })).toBeVisible()
    await expect(page.locator('#results-heading')).toContainText(`${dataset.length} entries`)
    await expect(page.locator('ol[aria-label="Catalogue entries"] > li')).toHaveCount(
      dataset.length
    )

    const html = await (await request.get('/')).text()
    expect(html).toContain('Phantom')
    expect(html).toContain('entry-list')
    expect(html).toContain('Server-side')
  })

  test('search writes to the URL and filters on the server-readable query', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel('Search entries').fill('flac')

    await expect(page).toHaveURL(/[?&]q=flac\b/)
    await expect(page.locator('ol[aria-label="Catalogue entries"] > li')).toHaveCount(1)
    await expect(page.locator('ol[aria-label="Catalogue entries"] > li')).toContainText('Nocturne')
    await expect(page.locator('#results-heading')).toContainText(`1 of ${dataset.length} entries`)
  })

  test('a facet click during the search debounce keeps the typed query', async ({ page }) => {
    await page.goto('/')

    // Type and toggle in one task so the 180 ms debounce cannot fire first.
    await page.evaluate(() => {
      const input = document.querySelector<HTMLInputElement>('#catalogue-search')
      const facet = document.querySelector<HTMLInputElement>(
        'input[name="discipline"][value="interface"]'
      )
      if (!input || !facet) throw new Error('search controls are missing')
      input.value = 'flac'
      input.dispatchEvent(new Event('input', { bubbles: true }))
      facet.click()
    })

    await expect(page).toHaveURL(/[?&]q=flac\b/)
    await expect(page).toHaveURL(/discipline=interface/)
    await expect(page.getByLabel('Search entries')).toHaveValue('flac')
    await expect(page.getByRole('checkbox', { name: /^Interface/ })).toBeChecked()
    await expect(page.locator('ol[aria-label="Catalogue entries"] > li')).toHaveCount(1)
  })

  test('a deep link renders the filtered result in the first HTML response', async ({
    page,
    request
  }) => {
    const html = await (await request.get('/?q=storage&discipline=data')).text()
    const expected = expectedEntries({ q: 'storage', disciplines: ['data'] })
    expect(expected.length).toBeGreaterThan(0)
    expect(html).not.toContain('entry-name-phantom')

    await page.goto('/?q=storage&discipline=data')
    await expect(page.getByLabel('Search entries')).toHaveValue('storage')
    await expect(page.getByRole('checkbox', { name: /Data/ })).toBeChecked()

    for (const entry of expected) {
      expect(html).toContain(`id="entry-name-${entry.slug}"`)
    }
    await expect(page.locator('ol[aria-label="Catalogue entries"] > li')).toHaveCount(
      expected.length
    )
  })

  test('a reload restores the controls and the filtered result from the URL', async ({ page }) => {
    await page.goto('/?q=storage&discipline=data&sort=name')
    const expected = expectedEntries({ q: 'storage', disciplines: ['data'] })

    await expect(page.getByLabel('Search entries')).toHaveValue('storage')
    await expect(page.getByRole('checkbox', { name: /Data/ })).toBeChecked()
    await expect(page.getByLabel('Sort')).toHaveValue('name')

    await page.reload()

    await expect(page.getByLabel('Search entries')).toHaveValue('storage')
    await expect(page.getByRole('checkbox', { name: /Data/ })).toBeChecked()
    await expect(page.getByLabel('Sort')).toHaveValue('name')
    await expect(page.locator('ol[aria-label="Catalogue entries"] > li')).toHaveCount(
      expected.length
    )
    await expect(page.locator('#results-heading')).toContainText(
      `${expected.length} of ${dataset.length} entries`
    )
  })

  test('discipline filter is applied, encoded in the URL and removable', async ({ page }) => {
    await page.goto('/')
    const expected = expectedEntries({ disciplines: ['data'] })

    await page.getByRole('checkbox', { name: /Data/ }).check()
    await expect(page).toHaveURL(/[?&]discipline=data\b/)
    await expect(page.locator('ol[aria-label="Catalogue entries"] > li')).toHaveCount(
      expected.length
    )
    await expect(page.locator('#results-heading')).toContainText(
      `${expected.length} of ${dataset.length} entries`
    )

    const visibleNames = await page.locator('.entry__name').allTextContents()
    expect(visibleNames).not.toContain('Phantom')
    expect(visibleNames).toContain('Geode')

    await page.getByRole('link', { name: 'Clear all' }).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.locator('ol[aria-label="Catalogue entries"] > li')).toHaveCount(
      dataset.length
    )
  })

  test('combines a query with a status filter', async ({ page }) => {
    const expected = expectedEntries({ q: 'rust', statuses: ['research'] })
    await page.goto('/?q=rust')

    await page
      .getByRole('group', { name: 'Status' })
      .getByRole('checkbox', { name: /Research/ })
      .check()
    await expect(page).toHaveURL(/[?&]status=research\b/)
    await expect(page.locator('ol[aria-label="Catalogue entries"] > li')).toHaveCount(
      expected.length
    )

    const names = await page.locator('.entry__name').allTextContents()
    for (const name of names) {
      const entry = dataset.find((candidate) => candidate.name === name.trim())
      expect(entry?.status).toBe('research')
    }
  })

  test('browser back and forward restore the filter state', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('checkbox', { name: /Systems/ }).check()
    await expect(page).toHaveURL(/discipline=systems/)

    await page.goBack()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole('checkbox', { name: /Systems/ })).not.toBeChecked()
    await expect(page.locator('ol[aria-label="Catalogue entries"] > li')).toHaveCount(
      dataset.length
    )

    await page.goForward()
    await expect(page).toHaveURL(/discipline=systems/)
    await expect(page.getByRole('checkbox', { name: /Systems/ })).toBeChecked()
    await expect(page.locator('ol[aria-label="Catalogue entries"] > li')).toHaveCount(
      expectedEntries({ disciplines: ['systems'] }).length
    )
  })

  test('sorting rewrites the URL and reorders the list', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel('Sort').selectOption('name')

    await expect(page).toHaveURL(/[?&]sort=name\b/)
    const names = (await page.locator('.entry__name').allTextContents()).map((name) => name.trim())
    expect(names[0]).toBe('Abyss')
    expect([...names].sort((a, b) => a.localeCompare(b))).toEqual(names)
  })

  test('shows an empty state and recovers without a dead end', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel('Search entries').fill('zzzz-no-such-project')

    await expect(page.locator('#results-heading')).toContainText(`0 of ${dataset.length} entries`)
    await expect(
      page.getByRole('heading', { level: 2, name: 'Nothing in the aperture.' })
    ).toBeVisible()

    await page.getByRole('button', { name: 'Clear search and filters' }).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.locator('ol[aria-label="Catalogue entries"] > li')).toHaveCount(
      dataset.length
    )
  })

  test('index page has no automated accessibility violations', async ({ page }) => {
    await page.goto('/')
    await expectNoAxeViolations(page, '/')
  })
})
