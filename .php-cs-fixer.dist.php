<?php

declare(strict_types=1);

require_once './vendor/autoload.php';

$config = new Nextcloud\CodingStandard\Config();
$config->getFinder()->in([__DIR__ . '/lib', __DIR__ . '/test/stubs']);

return $config;
