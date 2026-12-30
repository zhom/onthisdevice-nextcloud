import { expect, test } from '@playwright/test'

for (const [user, password] of [['admin', 'admin'], ['anna', 'onthisdevice-test']] as const) {
	test(`sign in as ${user}`, async ({ page }) => {
		await page.goto('/index.php/login?redirect_url=/index.php/apps/files/files')
		await page.locator('#user').fill(user)
		await page.locator('#password').fill(password)
		await page.locator('#password').press('Enter')
		await expect(page.locator('[data-cy-files-list-row-name]').first()).toBeVisible({ timeout: 50_000 })
		await page.context().storageState({ path: `test-results/${user}.json` })
	})
}
