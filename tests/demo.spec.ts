import { mkdir } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import axe from 'axe-core'

const activePage = (page: Page) => page.getByRole('navigation').locator('[aria-current="page"]')

test('links, back, forward, and direct routes', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dobry wieczór.Dobry smak.')
  await expect(activePage(page)).toHaveText('Start')
  await page.getByRole('link', { name: 'Menu QR' }).focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/menu\/?$/)
  await expect(activePage(page)).toHaveText('Menu QR')
  await page.getByRole('link', { name: 'Dostawa' }).click()
  await expect(page).toHaveURL(/\/dostawa\/?$/)
  await page.goBack()
  await expect(activePage(page)).toHaveText('Menu QR')
  await page.goForward()
  await expect(activePage(page)).toHaveText('Dostawa')
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Havanerou Ciebie.')
  await page.goto('./menu')
  await expect(activePage(page)).toHaveText('Menu QR')
})

test('swipes respect screen order, vertical scrolling, controls, and screen edges', async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 670 })
  await page.goto('./')
  const cdp = await context.newCDPSession(page)

  async function swipe(x: number, y: number, dx: number, dy = 0) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    for (const fraction of [.2, .4, .6, .8, 1]) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + dx * fraction, y: y + dy * fraction }] })
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }

  await swipe(200, 220, -125)
  await expect(activePage(page)).toHaveText('Menu QR')
  await swipe(200, 155, -125)
  await expect(activePage(page)).toHaveText('Menu QR')
  await swipe(200, 155, 125)
  await expect(activePage(page)).toHaveText('Start')
  await swipe(14, 215, 125)
  await expect(activePage(page)).toHaveText('Start')
  await swipe(170, 345, 125)
  await expect(activePage(page)).toHaveText('Dostawa')
  await swipe(180, 200, 125)
  await expect(activePage(page)).toHaveText('Dostawa')
  const address = page.getByRole('textbox', { name: 'Adres dostawy' })
  await address.scrollIntoViewIfNeeded()
  const field = (await address.boundingBox())!
  await swipe(field.x + 150, field.y + field.height / 2, -105)
  await expect(activePage(page)).toHaveText('Dostawa')
  await page.evaluate(() => window.scrollTo(0, 0))
  await swipe(200, 200, -125)
  await expect(activePage(page)).toHaveText('Start')
  await swipe(175, 465, 12, -220)
  await expect(activePage(page)).toHaveText('Start')
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(30)
  await page.getByRole('link', { name: 'Menu QR' }).click()
  await page.goBack()
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(30)
})

test('menu categories, dish details, and the full menu preview', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('link', { name: /grillowana quesadilla/i }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading', { name: 'Quesadilla' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(page).toHaveURL(/\/menu\/?$/)

  await page.getByRole('button', { name: 'Tacos', exact: true }).click()
  await expect(page.getByRole('listitem')).toHaveCount(1)
  await expect(page.getByRole('button', { name: 'Tacos', exact: true })).toHaveAttribute('aria-pressed', 'true')
  const tacoDetails = page.getByRole('button', { name: 'Tacos Zobacz szczegóły' })
  await tacoDetails.click()
  await expect(dialog.getByRole('heading', { name: 'Tacos' })).toBeVisible()
  await dialog.getByRole('button', { name: 'Zamknij' }).click()
  await expect(tacoDetails).toBeFocused()
  await page.getByRole('button', { name: 'Burrito', exact: true }).click()
  await expect(page.getByRole('listitem')).toHaveCount(1)
  await expect(page.getByRole('button', { name: 'Burrito Zobacz szczegóły' })).toBeVisible()
  await page.getByRole('button', { name: 'Dodatki' }).click()
  await expect(page.getByText('Brak pozycji w tej kategorii.', { exact: true }).last()).toBeVisible()
  await page.getByRole('button', { name: 'Pełne menu' }).click()
  await expect(dialog.getByText('Pełne menu pojawi się po potwierdzeniu przez restaurację.')).toBeVisible()
})

test('delivery stays in the browser and clears the example address', async ({ page }) => {
  await page.goto('./dostawa')
  const requests: string[] = []
  await page.waitForLoadState('networkidle')
  page.on('request', (request) => requests.push(request.url()))
  const address = page.getByRole('textbox', { name: 'Adres dostawy' })
  await address.fill('Przykładowa 8, Warszawa')
  await page.getByRole('button', { name: 'Sprawdź dostawę' }).click()
  await expect(page.getByRole('status')).toHaveText('To wersja demonstracyjna. Zamówienia z dostawą nie są jeszcze aktywne.')
  await expect(address).toHaveValue('')
  expect(requests).toEqual([])
  await page.getByRole('link', { name: 'Zobacz menu' }).click()
  await expect(activePage(page)).toHaveText('Menu QR')
})

const routes = [
  { path: './', file: 'start' },
  { path: './menu', file: 'menu-qr' },
  { path: './dostawa', file: 'dostawa' },
]

for (const width of [320, 360, 390, 430, 768, 1280]) {
  test(`layouts and images fit at ${width}px`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.setViewportSize({ width, height: 844 })
    for (const { path, file } of routes) {
      await page.goto(path)
      await page.locator('img').evaluateAll(async (images: HTMLImageElement[]) => {
        await Promise.all(images.map((image) => image.decode()))
      })
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)

      if (width === 390 && process.env.HAVANERO_SCREENSHOTS) {
        await mkdir('artifacts/screenshots', { recursive: true })
        await page.evaluate(() => document.fonts.ready)
        await page.screenshot({ path: `artifacts/screenshots/${file}.png`, animations: 'disabled', scale: 'css' })
        await page.screenshot({ path: `artifacts/screenshots/${file}-full.png`, animations: 'disabled', scale: 'css', fullPage: true })
      }
    }
    expect(errors).toEqual([])
  })
}

test('automated accessibility checks and reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const { path } of routes) {
    await page.goto(path)
    await page.addScriptTag({ content: axe.source })
    const { violations } = await page.evaluate(() => axe.run())
    expect(violations).toEqual([])
  }
  await page.getByRole('link', { name: 'Start' }).click()
  await expect(page.locator('.page-content')).toHaveCSS('animation-name', 'none')
})
