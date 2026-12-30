import type { INode } from '@nextcloud/files'

import { FileType, Permission } from '@nextcloud/files'
import { t } from '@nextcloud/l10n'

const SITE = 'https://onthisdevice.com'

/** The tools read whole files into memory, and a browser tab has little more than this. */
const MAX_BYTES = 2 * 1024 ** 3

const LOAD_TIMEOUT = 60_000

/** An error with a translated message for the user. */
export class HandOverError extends Error {}

/**
 * Whether the user may download all of these, and all of them are files.
 *
 * @param nodes The selected files and folders
 */
export function canHandOver(nodes: INode[]): boolean {
	return nodes.length > 0 && nodes.every((node) => node.type === FileType.File && node.isDavResource && isDownloadable(node))
}

/**
 * Opens onthisdevice.com in a new tab and gives it the files, from window to window.
 *
 * @param nodes The files
 */
export async function handOver(nodes: INode[]): Promise<void> {
	if (nodes.reduce((sum, node) => sum + (node.size ?? 0), 0) > MAX_BYTES) {
		throw new HandOverError(t('onthisdevice', 'onthisdevice takes up to 2 GB at a time. Choose fewer or smaller files.'))
	}

	// A browser allows a new tab only during the click, so the tab opens before the download.
	const tab = window.open(`${SITE}/#open`)
	if (!tab) {
		throw new HandOverError(t('onthisdevice', 'The browser blocked the new tab. Allow pop-ups for this site, then try again.'))
	}

	const closed = new AbortController()
	const watch = setInterval(() => tab.closed && closed.abort(), 500)
	try {
		const files: File[] = []
		for (const node of nodes) {
			files.push(await download(node, closed.signal))
		}
		await pageReady(tab, AbortSignal.any([closed.signal, AbortSignal.timeout(LOAD_TIMEOUT)]))
		tab.postMessage({ type: 'onthisdevice:files', files }, SITE)
	} catch (error) {
		// The message shows in this tab, so bring the user back to it.
		tab.close()
		throw closed.signal.aborted ? tabGone() : error
	} finally {
		clearInterval(watch)
	}
}

/**
 * Downloads a file into the browser.
 *
 * @param node The file
 * @param signal Stops the download
 */
async function download(node: INode, signal: AbortSignal): Promise<File> {
	try {
		const response = await fetch(node.encodedSource, { signal })
		if (!response.ok) {
			throw new Error(`HTTP ${response.status}`)
		}
		return new File([await response.blob()], node.basename, { type: node.mime })
	} catch (cause) {
		throw new HandOverError(
			// The toast shows plain text, so the name needs no escaping.
			t('onthisdevice', 'Could not download {file}. Check that you can still open it, then try again.', { file: node.basename }, { escape: false, sanitize: false }),
			{ cause },
		)
	}
}

/**
 * Asks the page until it answers, because it can load before or after the download ends.
 *
 * @param tab The window of the page
 * @param signal Stops the wait
 */
async function pageReady(tab: Window, signal: AbortSignal): Promise<void> {
	const done = new AbortController()
	const hello = () => tab.postMessage({ type: 'onthisdevice:hello' }, SITE)
	const repeat = setInterval(hello, 500)
	try {
		await new Promise<void>((resolve, reject) => {
			signal.addEventListener('abort', () => reject(tabGone()), { signal: done.signal })
			window.addEventListener('message', ({ source, origin, data }) => {
				if (source === tab && origin === SITE && data?.type === 'onthisdevice:ready') {
					resolve()
				}
			}, { signal: done.signal })
			hello()
		})
	} finally {
		clearInterval(repeat)
		done.abort()
	}
}

/** The user closed the tab, or the page did not answer. */
function tabGone(): HandOverError {
	return new HandOverError(t('onthisdevice', 'The onthisdevice tab closed or did not load. Try again and keep the tab open.'))
}

/**
 * The owner of a share can forbid the download. Files hides its own download action by the same rules.
 *
 * @param node The file
 */
function isDownloadable(node: INode): boolean {
	if ((node.permissions & Permission.READ) === 0 || String(node.attributes['hide-download']) === 'true') {
		return false
	}
	const attributes: { scope: string, key: string, value: unknown }[] = JSON.parse(node.attributes['share-attributes'] || '[]')
	return attributes.every(({ scope, key, value }) => scope !== 'permissions' || key !== 'download' || value === true)
}
