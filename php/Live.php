<?php

declare(strict_types=1);

namespace Seasons;

use Illuminate\Support\Facades\Auth;
use Pterodactyl\Models\User;
use Pterodactyl\Services\Extensions\ExtensionSettingDefinition;
use Pterodactyl\Services\Extensions\ExtensionSettings;
use Pterodactyl\Services\Extensions\ExtensionSettingsDefinition;

/**
 * What a page needs comes with the page itself: the panel puts the public values of an extension into every page it sends. So no page asks a second
 * time, and when nothing is on, next to nothing is sent. The owner's own list never leaves this way; it is read and saved by AdminController.
 */
final class Live extends ExtensionSettingsDefinition
{
    public function __construct(private readonly ExtensionSettings $kept)
    {
        parent::__construct($kept, [ExtensionSettingDefinition::make('live', 'live', null)->frontend()->public()->frontendType('json')]);
    }

    /** The settings form of the panel has nothing to show: there is a page for it. */
    public function schema(): array
    {
        return [];
    }

    public function validationRules(): array
    {
        return [];
    }

    public function update(array $input): void {}

    public function frontendConfig(bool $publicOnly = false): array
    {
        $user = Auth::user();

        return ['live' => self::for($this->kept, $publicOnly || ! $user instanceof User ? null : $user)];
    }

    /** @return array<string, mixed>|null */
    public static function for(ExtensionSettings $kept, ?User $user): ?array
    {
        $all = Plans::read($kept);
        if (! $all['where'][$user === null ? 'signin' : 'inside']) {
            return null;
        }
        $coming = Plans::coming($all, config()->string('app.timezone', 'UTC'));
        if ($coming === []) {
            return null;
        }
        $language = $user === null ? config()->string('app.locale', 'en') : $user->language;
        // Visitors learn what is on, not what comes.
        if ($user === null) {
            $coming = array_filter(array_slice($coming, 0, 1), fn (array $one): bool => $one['from'] <= time());
        }
        if ($coming === []) {
            return null;
        }
        $say = fn (string $key): string => (string) trans("ext-seasons::ui.me.$key", [], $language);

        return [
            'coming' => array_map(fn (array $one): array => ['from' => $one['from'], 'to' => $one['to'], 'look' => ['greeting' => Plans::greeting($one['look']['greeting'], $language)] + $one['look']], array_values($coming)),
            'work' => $all['where']['work'],
            'off' => $user === null ? null : $kept->forUser($user)->get('off'),
            'words' => array_combine($keys = ['off', 'on', 'gone', 'undo', 'failed', 'title', 'help'], array_map($say, $keys)),
            'lang' => $language,
        ];
    }
}
