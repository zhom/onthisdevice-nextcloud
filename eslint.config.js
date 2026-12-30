import { recommended } from '@nextcloud/eslint-config'

export default [
	...recommended,
	{ ignores: ['css/', 'js/', 'l10n/', 'build/', 'vendor/'] },
]
