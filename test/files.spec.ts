import type { Page } from '@playwright/test'

import { expect, test } from '@playwright/test'
import { createHash } from 'node:crypto'

const ACTION = 'onthisdevice-open'
const PDF = 'Nextcloud Manual.pdf'
const PDF_2 = 'Reasons to use Nextcloud.pdf'
const PNG = 'Nextcloud.png'

test.beforeEach(async ({ context }, { tags }) => {
	if (!tags.includes('@live')) {
		await context.route('https://onthisdevice.com/**', (route) => route.fulfill({ path: 'test/standin.html', contentType: 'text/html' }))
	}
})

async function openFiles(page: Page, user = 'admin', password = 'admin') {
	await page.goto('/index.php/login?redirect_url=/index.php/apps/files/files')
	await page.locator('#user').fill(user)
	await page.locator('#password').fill(password)
	await page.locator('#password').press('Enter')
	await expect(row(page, PDF)).toBeVisible({ timeout: 40_000 })
}

function row(page: Page, name: string) {
	return page.locator(`[data-cy-files-list-row-name="${name}"]`)
}

async function openMenu(page: Page, name: string) {
	await row(page, name).locator('[data-cy-files-list-row-actions]').getByRole('button').last().click()
}

function menuItem(page: Page) {
	return page.locator(`[data-cy-files-list-row-action="${ACTION}"]`)
}

async function choose(page: Page, name: string) {
	await openMenu(page, name)
	await menuItem(page).click()
}

/** What the stand-in page must list for a file of the user. */
async function listed(page: Page, name: string, type: string) {
	const response = await page.request.get(`/remote.php/dav/files/admin/${encodeURIComponent(name)}`)
	expect(response.ok()).toBe(true)
	return [name, type, createHash('sha256').update(await response.body()).digest('hex')].join('|')
}

for (const [name, type] of [[PDF, 'application/pdf'], [PNG, 'image/png']] as const) {
	test(`the menu hands over ${name}`, async ({ page }) => {
		await openFiles(page)
		const popup = page.waitForEvent('popup')
		await choose(page, name)
		const tab = await popup
		await expect(tab.locator('li')).toHaveText([await listed(page, name, type)])
		expect(tab.url()).toBe('https://onthisdevice.com/#open')
	})
}

test('the action for several files hands over two PDFs', async ({ page }) => {
	await openFiles(page)
	for (const name of [PDF, PDF_2]) {
		await row(page, name).locator('[data-cy-files-list-row-checkbox] input').check({ force: true })
	}
	const button = page.locator(`[data-cy-files-list-selection-action="${ACTION}"]`)
	if (!await button.isVisible()) {
		await page.locator('[data-cy-files-list-selection-actions]').getByRole('button').last().click()
	}
	const popup = page.waitForEvent('popup')
	await button.click()
	await expect((await popup).locator('li')).toHaveText([
		await listed(page, PDF, 'application/pdf'),
		await listed(page, PDF_2, 'application/pdf'),
	])
})

test('onthisdevice.com lists the tools for the file', { tag: '@live' }, async ({ page }) => {
	await openFiles(page)
	const popup = page.waitForEvent('popup')
	await choose(page, PDF)
	const site = await popup
	await expect(site.getByRole('heading', { name: PDF })).toBeVisible({ timeout: 40_000 })
	await site.getByRole('option', { name: 'Compress PDF' }).first().click()
	await site.waitForURL('https://onthisdevice.com/compress-pdf*')
	await expect(site.getByText(PDF).first()).toBeVisible()
})

test('a failed download closes the tab and names the file', async ({ page }) => {
	const name = 'R&D <plan>.txt'
	await openFiles(page)
	await page.route('**/remote.php/dav/files/admin/R*', (route) => route.fulfill({ status: 503 }))
	const popup = page.waitForEvent('popup')
	await choose(page, name)
	await expect(page.locator('.toastify')).toContainText(`Could not download ${name}.`)
	expect((await popup).isClosed()).toBe(true)
})

test('files of more than 2 GB open no tab', async ({ page, context }) => {
	await openFiles(page)
	await choose(page, 'Too large.mov')
	await expect(page.locator('.toastify')).toContainText('up to 2 GB')
	expect(context.pages()).toHaveLength(1)
})

test('a blocked tab shows how to allow it', async ({ page }) => {
	await page.addInitScript(() => {
		window.open = () => null
	})
	await openFiles(page)
	await choose(page, PDF)
	await expect(page.locator('.toastify')).toContainText('The browser blocked the new tab')
})

test('a tab that closes during the download gets a message', async ({ page }) => {
	await openFiles(page)
	await page.route(`**/remote.php/dav/files/admin/${encodeURIComponent(PDF)}`, () => {})
	const popup = page.waitForEvent('popup')
	await choose(page, PDF)
	await (await popup).close()
	await expect(page.locator('.toastify')).toContainText('The onthisdevice tab closed or did not load')
})

test('a folder does not have the action', async ({ page }) => {
	await openFiles(page)
	await openMenu(page, 'Documents')
	await expect(page.locator('[data-cy-files-list-row-action]').filter({ visible: true }).first()).toBeVisible()
	await expect(menuItem(page)).toHaveCount(0)
})

test('the menu is in the language of the user', async ({ page }) => {
	await openFiles(page, 'anna', 'onthisdevice-test')
	await openMenu(page, PDF)
	await expect(menuItem(page)).toHaveText('In onthisdevice öffnen')
})
