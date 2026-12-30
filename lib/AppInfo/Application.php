<?php

declare(strict_types=1);

namespace OCA\OnThisDevice\AppInfo;

use OCA\Files\Event\LoadAdditionalScriptsEvent;
use OCA\OnThisDevice\Listener\LoadFileAction;
use OCP\AppFramework\App;
use OCP\AppFramework\Bootstrap\IBootContext;
use OCP\AppFramework\Bootstrap\IBootstrap;
use OCP\AppFramework\Bootstrap\IRegistrationContext;

final class Application extends App implements IBootstrap {
	public const APP_ID = 'onthisdevice';

	public function __construct() {
		parent::__construct(self::APP_ID);
	}

	#[\Override]
	public function register(IRegistrationContext $context): void {
		$context->registerEventListener(LoadAdditionalScriptsEvent::class, LoadFileAction::class);
	}

	#[\Override]
	public function boot(IBootContext $context): void {
	}
}
