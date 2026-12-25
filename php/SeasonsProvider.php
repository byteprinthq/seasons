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
        // Only for our own addresses: routes nobody asks for make every page of the panel slower.
        if (OwnRoutes::needed($this->id())) {
            $this->registerApiRoutes();
        }
    }
}
