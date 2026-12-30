import { showError } from '@nextcloud/dialogs'
import { registerFileAction } from '@nextcloud/files'
import { t } from '@nextcloud/l10n'
import icon from '../img/app-dark.svg?raw'
import { canHandOver, handOver, HandOverError } from './handover.ts'

registerFileAction({
	id: 'onthisdevice-open',
	order: 40,
	displayName: () => t('onthisdevice', 'Open in onthisdevice'),
	iconSvgInline: () => icon,
	enabled: ({ nodes, view }) => view.id !== 'trashbin' && canHandOver(nodes),
	exec: async ({ nodes }) => {
		await run(nodes)
		return null
	},
	execBatch: async ({ nodes }) => {
		await run(nodes)
		return nodes.map(() => null)
	},
})

/**
 * Files shows its own message for an error that this does not catch.
 *
 * @param nodes The files
 */
async function run(nodes: Parameters<typeof handOver>[0]): Promise<void> {
	try {
		await handOver(nodes)
	} catch (error) {
		if (!(error instanceof HandOverError)) {
			throw error
		}
		showError(error.message)
	}
}
