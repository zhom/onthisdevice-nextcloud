<?php

declare(strict_types=1);

namespace OCA\OnThisDevice\Listener;

use OCA\Files\Event\LoadAdditionalScriptsEvent;
use OCA\OnThisDevice\AppInfo\Application;
use OCP\EventDispatcher\Event;
use OCP\EventDispatcher\IEventListener;
use OCP\Util;

/** @template-implements IEventListener<LoadAdditionalScriptsEvent> */
final class LoadFileAction implements IEventListener {
	#[\Override]
	public function handle(Event $event): void {
		Util::addInitScript(Application::APP_ID, Application::APP_ID . '-init');
	}
}
