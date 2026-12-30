// Nextcloud reads l10n/<language>.json on the server and l10n/<language>.js in the browser. This makes
// the second from the first, and fails when a language misses a text of the app.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

const source = ['src/init.ts', 'src/handover.ts'].map((file) => readFileSync(file, 'utf8')).join('\n')
const texts = [...source.matchAll(/\bt\('onthisdevice', '([^']+)'/g)].map(([, text]) => text)

for (const file of readdirSync('l10n').filter((name) => name.endsWith('.json'))) {
	const { translations, pluralForm } = JSON.parse(readFileSync(`l10n/${file}`, 'utf8'))
	const wrong = [
		...texts.filter((text) => !translations[text]).map((text) => `missing: ${text}`),
		...Object.keys(translations).filter((text) => !texts.includes(text)).map((text) => `not used: ${text}`),
	]
	if (wrong.length > 0) {
		throw new Error(`l10n/${file}\n${wrong.join('\n')}`)
	}
	writeFileSync(
		`l10n/${file.replace(/json$/, 'js')}`,
		`OC.L10N.register("onthisdevice", ${JSON.stringify(translations)}, ${JSON.stringify(pluralForm)});\n`,
	)
}
