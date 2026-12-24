<?php

declare(strict_types=1);

namespace Seasons;

use Pterodactyl\Extensions\ExtensionProvider;

final class SeasonsProvider extends ExtensionProvider
{
    public function boot(): void
    {
        $this->loadExtensionTranslations();
        $this->registerSettings(new Live($this->settings()));
        $this->registerApiRoutes();
    }
}
