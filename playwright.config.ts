import { defineConfig } from '@playwright/test'

export default defineConfig({
	testDir: 'test',
	fullyParallel: true,
	workers: 4,
	timeout: 60_000,
	use: {
		baseURL: process.env.NEXTCLOUD_URL ?? 'http://localhost:8035',
		screenshot: 'only-on-failure',
	},
})
