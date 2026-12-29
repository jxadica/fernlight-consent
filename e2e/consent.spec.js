import { expect, test } from '@playwright/test'

let googleRequests

test.beforeEach(async ({ page }) => {
  googleRequests = []
  // CookieConsent hides its banner from automated browsers.
  await page.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }))
  // Nothing is sent to Google: the tag is answered by an empty stub.
  await page.route(/google/, (route) => {
    googleRequests.push(route.request().url())
    return route.fulfill({ contentType: 'application/javascript', body: '' })
  })
})

const banner = (page) => page.locator('#cc-main .cm')
const commands = (page) => page.evaluate(() => (window.dataLayer || []).map((a) => Array.from(a)))
const stored = (page) => page.evaluate(() => localStorage.getItem('fernlight_gclid'))

for (const [name, path] of [['React', '/'], ['plain JavaScript', '/plain.html']]) {
  test.describe(name, () => {
    test('nothing is loaded or stored before a choice', async ({ page }) => {
      await page.goto(`${path}?gclid=TEST123`)
      await expect(banner(page)).toBeVisible()
      expect(googleRequests).toEqual([])
      expect(await stored(page)).toBeNull()
      const [first] = await commands(page)
      expect(first.slice(0, 2)).toEqual(['consent', 'default'])
    })

    test('reject keeps tracking off', async ({ page }) => {
      await page.goto(`${path}?gclid=TEST123`)
      await page.getByRole('button', { name: 'Reject all' }).click()
      await expect(banner(page)).toBeHidden()
      await page.reload()
      await expect(banner(page)).toBeHidden()
      expect(googleRequests).toEqual([])
      expect(await stored(page)).toBeNull()
    })

    test('accept loads the tag once, then withdrawal clears everything', async ({ page }) => {
      await page.goto(`${path}?gclid=TEST123&campaignid=42`)
      await page.getByRole('button', { name: 'Accept all' }).click()
      await expect.poll(() => googleRequests.length).toBe(1)
      expect((await commands(page)).map((c) => c.slice(0, 2).join(' '))).toEqual([
        'consent default',
        'consent update',
        expect.stringMatching(/^js /),
        'config AW-000000000',
        'config AW-000000000/demoLabel123',
      ])
      expect(await stored(page)).toBe('TEST123')

      await page.locator('.fernlight-floating').click()
      const preferences = page.locator('#cc-main .pm')
      await preferences.getByRole('button', { name: 'Reject all' }).click()
      await page.waitForEvent('load')
      expect(await stored(page)).toBeNull()
      expect(googleRequests.length).toBe(1)
    })
  })
}

test('React receives the values, even for a form that appears after navigation', async ({ page }) => {
  await page.goto('/?gclid=TEST123&campaignid=42')
  await page.getByRole('button', { name: 'Go to the enquiry form' }).click()
  await expect(page.getByTestId('react-state')).toHaveText('- / -')
  await page.getByRole('button', { name: 'Accept all' }).click()
  await expect(page.getByTestId('react-state')).toHaveText('TEST123 / 42')
  await expect(page.locator('input[name="gclid"]')).toHaveValue('TEST123')
  await expect(page.getByText('Google tag loaded: yes')).toBeVisible()
})

test('plain form fields are filled', async ({ page }) => {
  await page.goto('/plain.html?gclid=TEST123')
  await page.getByRole('button', { name: 'Accept all' }).click()
  await expect(page.locator('[data-campaign="gclid"]')).toHaveValue('TEST123')
})

test('German is available', async ({ page }) => {
  await page.goto('/?lang=de')
  await expect(page.getByRole('button', { name: 'Alle akzeptieren' })).toBeVisible()
})
